package com.waterx.safety.site;
import com.waterx.safety.auth.TokenService;
import io.zonky.test.db.postgres.embedded.EmbeddedPostgres;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.test.context.*;
import org.springframework.test.web.servlet.MockMvc;
import java.nio.file.*;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.security.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest @AutoConfigureMockMvc
class LocalTwinCandidateIntegrationTest {
    static final EmbeddedPostgres PG=start();
    static final Path STORAGE=storage();
    static EmbeddedPostgres start(){try{return EmbeddedPostgres.builder().start();}catch(Exception e){throw new ExceptionInInitializerError(e);}}
    static Path storage(){try{return Files.createTempDirectory("wx-synthetic-twin-storage-");}catch(Exception e){throw new ExceptionInInitializerError(e);}}
    @DynamicPropertySource static void props(DynamicPropertyRegistry p){
        p.add("spring.datasource.url",()->PG.getJdbcUrl("postgres","postgres"));p.add("spring.datasource.username",()->"postgres");p.add("spring.datasource.password",()->"");
        p.add("app.bootstrap.admin-username",()->"twin_fixture_bootstrap");p.add("app.bootstrap.admin-password",()->"Synthetic-Tests-Only-Fx92!");
        p.add("app.storage.local-dir",()->STORAGE.toString());
        p.add("app.twin.candidate.enabled",()->"true");
        p.add("app.twin.candidate.tenant",()->tenant.toString());
        p.add("app.twin.candidate.site",()->site.toString());
        p.add("app.twin.candidate.account-digest",()->fixtureAccountDigest());
        p.add("app.twin.candidate.version",()->"synthetic-v1");
        p.add("app.twin.candidate.sha256",()->"5dc89fbc8427270e367e6fccc445807b1ad42ddc5dcb691190366d0badcdac91");

    }
    @AfterAll static void stop()throws Exception{PG.close();}
    @Autowired MockMvc mvc; @Autowired JdbcClient db; @Autowired TokenService tokens;
    static String fixtureAccountDigest() {
        try { return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest("twin_candidate_fixture".getBytes(StandardCharsets.UTF_8))); }
        catch (NoSuchAlgorithmException e) { throw new AssertionError(e); }
    }
    static Path fixturePath() { return STORAGE.resolve("site-twins/preview").resolve(tenant.toString()).resolve(site.toString()).resolve(fixtureAccountDigest()); }
    static final String ENDPOINT="/api/v1/platform/sites/twin-scene";
    static final UUID tenant=UUID.fromString("10000000-0000-0000-0000-000000000001"),site=UUID.fromString("30000000-0000-0000-0000-000000000001"),other=UUID.fromString("30000000-0000-0000-0000-000000000002");
    UUID account(String name){
        UUID u=UUID.randomUUID(),e=UUID.randomUUID();
        db.sql("insert into employee(id,tenant_id,site_id,employee_no,display_name,status) values(?,?,?,?,?,'ACTIVE')").params(e,tenant,site,name,name).update();
        db.sql("insert into user_account(id,tenant_id,employee_id,username,password_hash,status,must_change_password) values(?,?,?,?,'unused','ACTIVE',false)").params(u,tenant,e,name).update();
        return u;
    }
    @Test void realBearerAcceptsOnlyExplicitScopedPinnedFixture() throws Exception {
        mvc.perform(get(ENDPOINT).header("X-Site-Id",site)).andExpect(status().isForbidden());
        UUID u=account("twin_scope_reader"); UUID v=account("twin_scope_other");UUID role=UUID.randomUUID(),per=UUID.randomUUID();
        db.sql("insert into role(id,tenant_id,code,name,role_level) values(?,?,'TWIN_SYNTH','test','SITE')").params(role,tenant).update();
        db.sql("insert into permission(id,code,name) values(?,'twin:qingshanhu:read','test')").param(per).update();
        db.sql("insert into role_permission(tenant_id,role_id,permission_id) values(?,?,?)").params(tenant,role,per).update();
        for(var reader:List.of(u,v))db.sql("insert into user_role_scope(id,tenant_id,user_id,role_id,scope_type,scope_id) values(gen_random_uuid(),?,?,?,'TENANT',?)").params(tenant,reader,role,tenant).update();
        UUID c=account("twin_candidate_fixture");
        db.sql("insert into user_role_scope(id,tenant_id,user_id,role_id,scope_type,scope_id) values(gen_random_uuid(),?,?,?,'SITE',?)").params(tenant,c,role,site).update();
        var token=tokens.issue(c,tenant).accessToken();var otherToken=tokens.issue(u,tenant).accessToken();
        var preview = Files.createDirectories(fixturePath());
        var accepted = preview.resolve("synthetic-v1.html");
        mvc.perform(get(ENDPOINT).header("X-Site-Id",site).header("Authorization","Bearer "+token)).andExpect(status().isServiceUnavailable());
        Files.writeString(preview.resolve("synthetic-v2.html"), "<!doctype html><html lang=\"zh\"><title>合成候选</title><p>仅供隔离环境验证</p></html>");
        mvc.perform(get(ENDPOINT).header("X-Site-Id",site).header("Authorization","Bearer "+token)).andExpect(status().isServiceUnavailable());
        Files.copy(preview.resolve("synthetic-v2.html"), accepted);
        mvc.perform(get(ENDPOINT).header("X-Site-Id",site).header("Authorization","Bearer "+token)).andExpect(status().isOk()).andExpect(jsonPath("$.displayProject").value("私有候选场景")).andExpect(jsonPath("$.html").value(Files.readString(accepted))).andExpect(header().string("Cache-Control","no-store"));
        mvc.perform(get(ENDPOINT).header("X-Site-Id",site).header("Authorization","Bearer "+otherToken)).andExpect(status().isNoContent());
        mvc.perform(get(ENDPOINT).header("X-Site-Id",other).header("Authorization","Bearer "+token)).andExpect(status().isForbidden());
        Files.writeString(accepted, "modified synthetic fixture");
        mvc.perform(get(ENDPOINT).header("X-Site-Id",site).header("Authorization","Bearer "+token)).andExpect(status().isInternalServerError()).andExpect(content().string(""));
        db.sql("update user_role_scope set valid_until=now() where user_id=?").param(c).update();
        mvc.perform(get(ENDPOINT).header("X-Site-Id",site).header("Authorization","Bearer "+token)).andExpect(status().isForbidden());
        tokens.revoke(token);
        mvc.perform(get(ENDPOINT).header("X-Site-Id",site).header("Authorization","Bearer "+token)).andExpect(status().isUnauthorized());
    }
    @Test void malformedConfigurationFailsClosed() {
        String id=tenant.toString(), valid="a".repeat(64);
        org.junit.jupiter.api.Assertions.assertThrows(IllegalArgumentException.class, () -> new LocalTwinCandidatePreview("",id,valid,"candidate",valid));
        org.junit.jupiter.api.Assertions.assertThrows(IllegalArgumentException.class, () -> new LocalTwinCandidatePreview(id,id,"reviewer","candidate",valid));
        org.junit.jupiter.api.Assertions.assertThrows(IllegalArgumentException.class, () -> new LocalTwinCandidatePreview(id,id,valid,"../default",valid));
        org.junit.jupiter.api.Assertions.assertThrows(IllegalArgumentException.class, () -> new LocalTwinCandidatePreview(id,id,valid,"candidate",""));
    }

}
