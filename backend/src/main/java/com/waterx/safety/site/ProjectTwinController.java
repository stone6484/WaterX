package com.waterx.safety.site;

import com.waterx.safety.auth.CurrentUser;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RestController;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.NoSuchFileException;
import java.nio.file.Path;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.HexFormat;
import java.util.Locale;
import java.util.UUID;

@RestController
public class ProjectTwinController {
    private static final String REV27 = "9ca21f2e8d4bbed4c6989212ac1f4aa69372c18a8acb1bbacc87eff4e9990128";
    private static final String DEMO_REV27 = "fce8c99e7a3810da951dee962c8ce2a5557d955628724ae789bc8b0278811147";
    private static final String SHOWCASE = "qsh-20261215-ui";
    private static final String TWIN_SHA = "265b5aefc2143d8918b7e1c1e0872eb3a3c8962204bac55fab1bd30d006d18e2";
    private static final String GIS_SHA = "d47b6ecdd3beccbbdaf853cda206490ebbb3dc3ed8ebbb345e2623438a11923b";
    private static final String PROJECT_NAME = "青山湖科技城污水处理厂";
    private final SiteAccessService sites;
    private final Path root;
    private final LocalTwinCandidatePreview candidate;

    public ProjectTwinController(SiteAccessService sites, String storageDir) {
        this(sites, storageDir, (LocalTwinCandidatePreview) null);
    }

    @Autowired
    public ProjectTwinController(SiteAccessService sites, @Value("${app.storage.local-dir}") String storageDir,
                                 ObjectProvider<LocalTwinCandidatePreview> candidate) {
        this(sites, storageDir, candidate.getIfAvailable());
    }

    private ProjectTwinController(SiteAccessService sites, String storageDir, LocalTwinCandidatePreview candidate) {
        this.sites = sites;
        this.root = Path.of(storageDir, "site-twins");
        this.candidate = candidate;
    }

    public record Scene(String html, String displayProject) {}

    private Path exhibitDirectory(CurrentUser user, UUID site, String account) {
        return root.resolve("showcase").resolve(user.tenantId().toString())
                .resolve(site.toString()).resolve(account).resolve(SHOWCASE);
    }

    @GetMapping("/api/v1/platform/sites/gis-scene")
    public ResponseEntity<Scene> gisScene(@AuthenticationPrincipal CurrentUser user,
                                          @RequestHeader("X-Site-Id") UUID siteId) throws IOException, NoSuchAlgorithmException {
        sites.requireSiteAccess(user, siteId);
        String account = digest(user.username().toLowerCase(Locale.ROOT).getBytes(StandardCharsets.UTF_8));
        Path exhibit = exhibitDirectory(user, siteId, account);
        if (Files.notExists(exhibit)) {
            return ResponseEntity.noContent().cacheControl(CacheControl.noStore()).build();
        }
        return readPinned(exhibit.resolve("gis.html"), GIS_SHA, PROJECT_NAME);
    }

    @GetMapping("/api/v1/platform/sites/twin-scene")
    public ResponseEntity<Scene> scene(@AuthenticationPrincipal CurrentUser user,
                                       @RequestHeader("X-Site-Id") UUID siteId) throws IOException, NoSuchAlgorithmException {
        sites.requireSiteAccess(user, siteId);
        String account = digest(user.username().toLowerCase(Locale.ROOT).getBytes(StandardCharsets.UTF_8));
        if (candidate != null && candidate.matches(user, siteId, account)) {
            if (!sites.mayReadProjectTwin(user, siteId)) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN).cacheControl(CacheControl.noStore()).build();
            }
            return readPinned(candidate.file(root), candidate.sha(), "私有候选场景");
        }
        Path published = exhibitDirectory(user, siteId, account);
        if (!Files.notExists(published)) {
            return readPinned(published.resolve("twin.html"), TWIN_SHA, PROJECT_NAME);
        }
        // Only a privately installed, account-scoped exhibit can replace the ordinary demo.
        Path exhibit = root.resolve("showcase").resolve(user.tenantId().toString())
                .resolve(siteId.toString()).resolve(account + ".html");
        if (Files.isRegularFile(exhibit)) {
            return readPinned(exhibit, DEMO_REV27, PROJECT_NAME);
        }
        Path directory = root.resolve(siteId.toString());
        if (Files.notExists(directory)) {
            return ResponseEntity.noContent().cacheControl(CacheControl.noStore()).build();
        }
        if (!sites.mayReadProjectTwin(user, siteId)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).cacheControl(CacheControl.noStore()).build();
        }
        return readPinned(directory.resolve("qingshanhu-rev27.html"), REV27, null);
    }

    private static String digest(byte[] bytes) throws NoSuchAlgorithmException {
        return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(bytes));
    }

    private ResponseEntity<Scene> readPinned(Path file, String expected, String displayProject)
            throws IOException, NoSuchAlgorithmException {
        byte[] bytes;
        try {
            bytes = Files.readAllBytes(file);
        } catch (NoSuchFileException missing) {
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).cacheControl(CacheControl.noStore()).build();
        }
        if (!expected.equals(digest(bytes))) {
            return ResponseEntity.internalServerError().cacheControl(CacheControl.noStore()).build();
        }
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(new Scene(new String(bytes, StandardCharsets.UTF_8), displayProject));
    }
}
