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
class LocalTwinBearerIntegrationTest {
    static final EmbeddedPostgres PG=start();
    static final Path STORAGE=storage();
    static EmbeddedPostgres start(){try{return EmbeddedPostgres.builder().start();}catch(Exception e){throw new ExceptionInInitializerError(e);}}
    static Path storage(){try{return Files.createTempDirectory("wx-synthetic-twin-storage-");}catch(Exception e){throw new ExceptionInInitializerError(e);}}
    @DynamicPropertySource static void props(DynamicPropertyRegistry p){
        p.add("spring.datasource.url",()->PG.getJdbcUrl("postgres","postgres"));p.add("spring.datasource.username",()->"postgres");p.add("spring.datasource.password",()->"");
        p.add("app.bootstrap.admin-username",()->"twin_fixture_bootstrap");p.add("app.bootstrap.admin-password",()->"Synthetic-Tests-Only-Fx92!");
        p.add("app.storage.local-dir",()->STORAGE.toString());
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
    @Test void realBearerAndScopeKeepPrivateFileClosedUntilReviewed() throws Exception {
        mvc.perform(get(ENDPOINT).header("X-Site-Id",site)).andExpect(status().isForbidden());
        UUID u=account("twin_scope_reader"); UUID v=account("twin_scope_other");UUID role=UUID.randomUUID(),per=UUID.randomUUID();
        db.sql("insert into role(id,tenant_id,code,name,role_level) values(?,?,'TWIN_SYNTH','test','SITE')").params(role,tenant).update();
        db.sql("insert into permission(id,code,name) values(?,'twin:qingshanhu:read','test')").param(per).update();
        db.sql("insert into role_permission(tenant_id,role_id,permission_id) values(?,?,?)").params(tenant,role,per).update();
        for(var reader:List.of(u,v))db.sql("insert into user_role_scope(id,tenant_id,user_id,role_id,scope_type,scope_id) values(gen_random_uuid(),?,?,?,'TENANT',?)").params(tenant,reader,role,tenant).update();
        var token=tokens.issue(u,tenant).accessToken();var another=tokens.issue(v,tenant).accessToken();
        mvc.perform(get(ENDPOINT).header("X-Site-Id",site).header("Authorization","Bearer "+token)).andExpect(status().isNoContent()).andExpect(header().string("Cache-Control","no-store"));
        var key=HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest("twin_scope_reader".getBytes(StandardCharsets.UTF_8)));
        var path=Files.createDirectories(STORAGE.resolve("site-twins/showcase").resolve(tenant.toString()).resolve(site.toString()));
        Files.writeString(path.resolve(key+".html"),"Unpinned synthetic content");
        mvc.perform(get(ENDPOINT).header("X-Site-Id",site).header("Authorization","Bearer "+token)).andExpect(status().isInternalServerError()).andExpect(content().string("")).andExpect(header().string("Cache-Control","no-store"));
        mvc.perform(get(ENDPOINT).header("X-Site-Id",site).header("Authorization","Bearer "+another)).andExpect(status().isNoContent());
        mvc.perform(get(ENDPOINT).header("X-Site-Id",other).header("Authorization","Bearer "+token)).andExpect(status().isNoContent());
        String mapEndpoint = "/api/v1/platform/sites/gis-scene";
        mvc.perform(get(mapEndpoint).header("X-Site-Id", site)).andExpect(status().isForbidden());
        var paired = Files.createDirectories(path.resolve(key).resolve("qsh-20261215-ui"));
        Files.writeString(paired.resolve("gis.html"), "Unverified synthetic map");
        mvc.perform(get(mapEndpoint).header("X-Site-Id", site).header("Authorization", "Bearer " + token))
                .andExpect(status().isInternalServerError()).andExpect(content().string(""))
                .andExpect(header().string("Cache-Control", "no-store"));
        mvc.perform(get(mapEndpoint).header("X-Site-Id", site).header("Authorization", "Bearer " + another))
                .andExpect(status().isNoContent());
        mvc.perform(get(mapEndpoint).header("X-Site-Id", other).header("Authorization", "Bearer " + token))
                .andExpect(status().isNoContent());
        tokens.revoke(token);
        mvc.perform(get(mapEndpoint).header("X-Site-Id", site).header("Authorization", "Bearer " + token))
                .andExpect(status().isUnauthorized());
        mvc.perform(get(ENDPOINT).header("X-Site-Id",site).header("Authorization","Bearer "+token)).andExpect(status().isUnauthorized());
    }
    @Test void candidateProfileIsOffByDefaultEvenWithCorrectFixtureBytes() throws Exception {
        UUID c=account("twin_candidate_fixture"), role=UUID.randomUUID();
        db.sql("insert into role(id,tenant_id,code,name,role_level) values(?,?,'TWIN_DEFAULT_TEST','test','SITE')").params(role,tenant).update();
        db.sql("insert into user_role_scope(id,tenant_id,user_id,role_id,scope_type,scope_id) values(gen_random_uuid(),?,?,?,'SITE',?)").params(tenant,c,role,site).update();
        var token=tokens.issue(c,tenant).accessToken();
        var d=Files.createDirectories(fixturePath());
        Files.writeString(d.resolve("synthetic-v1.html"), "<!doctype html><html lang=\"zh\"><title>合成候选</title><p>仅供隔离环境验证</p></html>");
        mvc.perform(get(ENDPOINT).header("X-Site-Id",site).header("Authorization","Bearer "+token)).andExpect(status().isNoContent());
    }

}
