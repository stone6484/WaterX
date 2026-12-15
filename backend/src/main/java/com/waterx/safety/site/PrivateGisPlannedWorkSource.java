package com.waterx.safety.site;

import static com.waterx.safety.site.ProjectGisPlannedWorkController.*;

import com.fasterxml.jackson.databind.ObjectMapper;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.HexFormat;
import java.util.HashSet;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

@Component
@ConditionalOnProperty(name="app.gis.planned-work.enabled",havingValue="true")
public class PrivateGisPlannedWorkSource implements Source {
    private static final int BYTE_LIMIT = 512 * 1024;
    private static final Set<String> LOCATIONS = Set.of("unlocated", "road-reference", "endpoints-verified");
    private final ObjectMapper mapper;
    private final Path root;
    private final UUID tenant;
    private final UUID site;
    private final String version;
    private final String digest;

    public PrivateGisPlannedWorkSource(ObjectMapper mapper,
            @Value("${app.storage.local-dir}") String storageDir,
            @Value("${app.gis.planned-work.tenant}") UUID tenant,
            @Value("${app.gis.planned-work.site}") UUID site,
            @Value("${app.gis.planned-work.version}") String version,
            @Value("${app.gis.planned-work.sha256}") String digest) {
        if (!text(version,100) || !digest.matches("[0-9a-f]{64}")) throw new IllegalArgumentException("Invalid GIS snapshot manifest");
        this.mapper=mapper;
        this.root=Path.of(storageDir,"gis-planned-work").toAbsolutePath().normalize();
        this.tenant=tenant; this.site=site; this.version=version; this.digest=digest;
    }

    @Override public Optional<Snapshot> find(UUID requestedTenant, UUID requestedSite) {
        if (!tenant.equals(requestedTenant) || !site.equals(requestedSite)) return Optional.empty();
        try {
            var storage = root.getParent().toRealPath();
            var expected = storage.resolve("gis-planned-work").resolve(tenant.toString()).resolve(site.toString()).resolve("planned-work.json");
            var actual = expected.toRealPath();
            if (!actual.equals(expected) || !Files.isRegularFile(actual)) throw unavailable();
            byte[] bytes;
            try (var input = Files.newInputStream(actual, java.nio.file.LinkOption.NOFOLLOW_LINKS)) {
                bytes = input.readNBytes(BYTE_LIMIT+1);
            }
            if (bytes.length>BYTE_LIMIT || !digest.equals(HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(bytes)))) throw unavailable();
            var snapshot=mapper.readerFor(Snapshot.class).with(com.fasterxml.jackson.databind.DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES)
                    .with(com.fasterxml.jackson.databind.DeserializationFeature.FAIL_ON_TRAILING_TOKENS).<Snapshot>readValue(bytes);
            if (snapshot==null || !tenant.equals(snapshot.tenantId()) || !site.equals(snapshot.siteId())
                    || !version.equals(snapshot.version()) || snapshot.rows()==null || snapshot.rows().size()>1000) throw unavailable();
            var ids=new HashSet<String>();
            for (var row:snapshot.rows()) {
                if(row==null || !text(row.id(),100) || !ids.add(row.id().trim()) || !"planned".equals(row.kind())
                        || !text(row.label(),300) || row.location()==null || !LOCATIONS.contains(row.location()) || !text(row.source(),300)
                        || row.quantities()==null || row.quantities().size()>20) throw unavailable();
                for(var quantity:row.quantities()){
                    if(quantity==null || quantity.metres()==null || quantity.metres().signum()<0 || quantity.metres().compareTo(java.math.BigDecimal.valueOf(100000000))>0
                            || !text(quantity.source(),300)) throw unavailable();
                }
            }
            return Optional.of(snapshot);
        } catch (IOException | NoSuchAlgorithmException | IllegalArgumentException failed) {
            throw unavailable();
        }
    }

    private static boolean text(String value, int limit) { return value!=null && !value.isBlank() && value.length()<=limit; }
    private static ResponseStatusException unavailable() { return new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,"GIS snapshot unavailable"); }
}
