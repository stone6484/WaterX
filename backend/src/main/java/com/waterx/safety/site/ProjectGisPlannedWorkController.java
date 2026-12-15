package com.waterx.safety.site;

import com.waterx.safety.auth.CurrentUser;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@RestController
public class ProjectGisPlannedWorkController {
    private final SiteAccessService sites;
    private final ObjectProvider<Source> sources;

    ProjectGisPlannedWorkController(SiteAccessService sites, ObjectProvider<Source> sources) {
        this.sites = sites;
        this.sources = sources;
    }

    // No source is enabled by default and registering one does not confer a site grant.
    public interface Source {
        Optional<Snapshot> find(UUID tenantId, UUID siteId);
    }

    public record Quantity(BigDecimal metres, String source) {}
    public record Row(String id, String kind, String label, String location, String source, List<Quantity> quantities) {}
    public record Snapshot(UUID tenantId, UUID siteId, String version, List<Row> rows) {}

    @GetMapping("/api/v1/platform/sites/gis-planned-work")
    public ResponseEntity<Snapshot> plannedWork(@AuthenticationPrincipal CurrentUser user,
                                               @RequestHeader("X-Site-Id") UUID siteId) {
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).cacheControl(CacheControl.noStore()).build();
        }
        sites.requireSiteAccess(user, siteId);
        if (!sites.mayReadPlannedGisWork(user, siteId)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).cacheControl(CacheControl.noStore()).build();
        }
        var source = sources.getIfAvailable();
        if (source == null) {
            return ResponseEntity.noContent().cacheControl(CacheControl.noStore()).build();
        }
        var response = source.find(user.tenantId(), siteId);
        if (response.isEmpty()) {
            return ResponseEntity.noContent().cacheControl(CacheControl.noStore()).build();
        }
        var snapshot = response.get();
        if (!user.tenantId().equals(snapshot.tenantId()) || !siteId.equals(snapshot.siteId())) {
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).cacheControl(CacheControl.noStore()).build();
        }
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(snapshot);
    }
}
