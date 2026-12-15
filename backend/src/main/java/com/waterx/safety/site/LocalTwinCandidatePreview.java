package com.waterx.safety.site;

import com.waterx.safety.auth.CurrentUser;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

import java.nio.file.Path;
import java.util.Objects;
import java.util.UUID;

/** An independently pinned private scene. No candidate is enabled on an ordinary boot. */
@Component
@ConditionalOnProperty(prefix = "app.twin.candidate", name = "enabled", havingValue = "true")
final class LocalTwinCandidatePreview {
    private final UUID tenant;
    private final UUID site;
    private final String accountDigest;
    private final String version;
    private final String sha;

    LocalTwinCandidatePreview(@Value("${app.twin.candidate.tenant:}") String tenant,
                          @Value("${app.twin.candidate.site:}") String site,
                          @Value("${app.twin.candidate.account-digest:}") String accountDigest,
                          @Value("${app.twin.candidate.version:}") String version,
                          @Value("${app.twin.candidate.sha256:}") String sha) {
        this.tenant = uuid(tenant);
        this.site = uuid(site);
        this.accountDigest = validate(accountDigest, "[0-9a-f]{64}", "account-digest");
        this.version = validate(version, "[a-z0-9][a-z0-9_-]{0,63}", "version");
        this.sha = validate(sha, "[0-9a-f]{64}", "sha256");
    }

    private static UUID uuid(String s) {
        return UUID.fromString(validate(s, "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}", "tenant/site"));
    }

    private static String validate(String value, String pattern, String field) {
        if (!value.matches(pattern)) throw new IllegalArgumentException("Invalid private twin candidate configuration: " + field);
        return value;
    }

    boolean matches(CurrentUser user, UUID currentSite, String digest) {
        return user != null && tenant.equals(user.tenantId()) && site.equals(currentSite)
                && Objects.equals(accountDigest, digest);
    }

    Path file(Path root) {
        return root.resolve("preview").resolve(tenant.toString()).resolve(site.toString())
                .resolve(accountDigest).resolve(version + ".html");
    }

    String sha() { return sha; }
}
