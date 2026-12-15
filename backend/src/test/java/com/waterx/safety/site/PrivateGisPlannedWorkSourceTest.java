package com.waterx.safety.site;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.waterx.safety.auth.*;
import com.waterx.safety.common.BusinessException;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpStatus;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.web.server.ResponseStatusException;

import java.nio.file.Files;
import java.nio.file.Path;
import java.security.MessageDigest;
import java.util.HexFormat;
import java.util.Set;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(ProjectGisPlannedWorkController.class)
@Import({SecurityConfig.class, BearerTokenFilter.class, PrivateGisPlannedWorkSource.class})
class PrivateGisPlannedWorkSourceTest {
    private static final UUID TENANT=UUID.randomUUID(), SITE=UUID.randomUUID();
    private static final CurrentUser READER=new CurrentUser(UUID.randomUUID(),TENANT,"SIM","SIM",false,Set.of());
    @org.junit.jupiter.api.io.TempDir static Path storage;
    @Autowired MockMvc mvc;
    @MockitoBean TokenService tokens;
    @MockitoBean SiteAccessService access;
    private static String sha(byte[] bytes) throws Exception {
        return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(bytes));
    }
    private static byte[] data() {
        return """
                {"tenantId":"%s","siteId":"%s","version":"SIM-v1","rows":[
                 {"id":"SIM-1","kind":"planned","label":"Synthetic road","location":"unlocated","source":"SIM-ref","quantities":[]}]}
                """.formatted(TENANT,SITE).getBytes(java.nio.charset.StandardCharsets.UTF_8);
    }
    private static Path file() throws Exception {
        return Files.createDirectories(storage.resolve("gis-planned-work").resolve(TENANT.toString()).resolve(SITE.toString()))
                .resolve("planned-work.json");
    }
    @DynamicPropertySource static void config(DynamicPropertyRegistry props) {
        props.add("app.storage.local-dir",()->storage.toString());
        props.add("app.gis.planned-work.enabled",()->"true");
        props.add("app.gis.planned-work.tenant",TENANT::toString);
        props.add("app.gis.planned-work.site",SITE::toString);
        props.add("app.gis.planned-work.version",()->"SIM-v1");
        props.add("app.gis.planned-work.sha256",()->{
            try {return sha(data());}catch(Exception e){throw new IllegalStateException(e);}
        });
    }

    @Test void springSecurityAndSourceKeepSiteResourcesPrivate() throws Exception {
        Files.write(file(),data());
        String endpoint="/api/v1/platform/sites/gis-planned-work";
        when(tokens.authenticate("sim")).thenReturn(READER);
        when(access.mayReadPlannedGisWork(READER,SITE)).thenReturn(true);
        mvc.perform(get(endpoint).header("X-Site-Id",SITE)).andExpect(status().isForbidden());
        mvc.perform(get(endpoint).header("Authorization","Bearer sim").header("X-Site-Id",SITE))
                .andExpect(status().isOk()).andExpect(header().string("Cache-Control","no-store"))
                .andExpect(jsonPath("$.version").value("SIM-v1")).andExpect(jsonPath("$.rows[0].id").value("SIM-1"));
        UUID other=UUID.randomUUID();
        doThrow(new BusinessException("SITE_ACCESS_DENIED","denied",HttpStatus.FORBIDDEN))
                .when(access).requireSiteAccess(READER,other);
        mvc.perform(get(endpoint).header("Authorization","Bearer sim").header("X-Site-Id",other))
                .andExpect(status().isForbidden());
        var otherTenant=new CurrentUser(UUID.randomUUID(),UUID.randomUUID(),"Other","Other",false,Set.of());
        when(tokens.authenticate("other")).thenReturn(otherTenant);
        when(access.mayReadPlannedGisWork(otherTenant,SITE)).thenReturn(true);
        mvc.perform(get(endpoint).header("Authorization","Bearer other").header("X-Site-Id",SITE))
                .andExpect(status().isNoContent()).andExpect(content().string(""));
    }

    @Test void pinnedManifestRejectsWrongVersionOrModifiedContents() throws Exception {
        Files.write(file(),data());
        var mismatch=new PrivateGisPlannedWorkSource(new ObjectMapper(),storage.toString(),TENANT,SITE,"SIM-v2",sha(data()));
        assertEquals(503,assertThrows(ResponseStatusException.class,()->mismatch.find(TENANT,SITE)).getStatusCode().value());
        var correct=new PrivateGisPlannedWorkSource(new ObjectMapper(),storage.toString(),TENANT,SITE,"SIM-v1",sha(data()));
        Files.writeString(file(),"{}");
        assertEquals(503,assertThrows(ResponseStatusException.class,()->correct.find(TENANT,SITE)).getStatusCode().value());
    }
}
