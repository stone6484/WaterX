package com.waterx.safety.site;

import com.waterx.safety.auth.CurrentUser;
import com.waterx.safety.common.BusinessException;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.http.HttpStatus;

import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;
import static com.waterx.safety.site.ProjectGisPlannedWorkController.*;

class ProjectGisPlannedWorkControllerTest {
    private final UUID site = UUID.randomUUID();
    private final UUID tenant = UUID.randomUUID();
    private final CurrentUser reader = new CurrentUser(UUID.randomUUID(), tenant, "reader", "Viewer", false, Set.of());
    private final SiteAccessService access = mock(SiteAccessService.class);
    @SuppressWarnings("unchecked")
    private final ObjectProvider<Source> sources = mock(ObjectProvider.class);
    private final Source source = mock(Source.class);
    private final ProjectGisPlannedWorkController controller = new ProjectGisPlannedWorkController(access, sources);

    @Test void anonymousNeverLooksUpAProject() {
        assertEquals(401, controller.plannedWork(null, site).getStatusCode().value());
        verifyNoInteractions(access, sources);
    }

    @Test void wrongSiteOrTenantIsRejectedBySiteAccessBeforeGrantOrSource() {
        UUID wrongSite = UUID.randomUUID();
        var wrongTenant = new CurrentUser(reader.userId(), UUID.randomUUID(), "reader", "Viewer", false, Set.of());
        var denied = new BusinessException("SITE_ACCESS_DENIED", "denied", HttpStatus.FORBIDDEN);
        when(access.requireSiteAccess(reader, wrongSite)).thenThrow(denied);
        when(access.requireSiteAccess(wrongTenant, site)).thenThrow(denied);
        assertThrows(BusinessException.class, () -> controller.plannedWork(reader, wrongSite));
        assertThrows(BusinessException.class, () -> controller.plannedWork(wrongTenant, site));
        verify(access, never()).mayReadPlannedGisWork(any(), any());
        verifyNoInteractions(sources);
    }

    @Test void accessibleSiteWithoutGisGrantCannotReadTheSource() {
        assertEquals(403, controller.plannedWork(reader, site).getStatusCode().value());
        verifyNoInteractions(sources);
    }

    @Test void permittedSiteWithoutConfiguredSourceReturnsNoContent() {
        when(access.mayReadPlannedGisWork(reader, site)).thenReturn(true);
        assertEquals(204, controller.plannedWork(reader, site).getStatusCode().value());
    }

    @Test void permittedSiteGetsItsBoundSnapshotWithNoStore() {
        when(access.mayReadPlannedGisWork(reader, site)).thenReturn(true);
        when(sources.getIfAvailable()).thenReturn(source);
        var fixture = new Snapshot(tenant, site, "SIM-1", List.of(
                new Row("SIM-1", "planned", "Synthetic road", "unlocated", "SIM-source", List.of())));
        when(source.find(tenant, site)).thenReturn(Optional.of(fixture));
        var result = controller.plannedWork(reader, site);
        assertEquals(200, result.getStatusCode().value());
        assertEquals(fixture, result.getBody());
        assertEquals("no-store", result.getHeaders().getCacheControl());
    }

    @Test void misroutedSourceNeverReturnsMismatchedData() {
        when(access.mayReadPlannedGisWork(reader, site)).thenReturn(true);
        when(sources.getIfAvailable()).thenReturn(source);
        for (var wrong : List.of(new Snapshot(UUID.randomUUID(), site, "SIM", List.of()),
                new Snapshot(tenant, UUID.randomUUID(), "SIM", List.of()))) {
            when(source.find(tenant, site)).thenReturn(Optional.of(wrong));
            var result = controller.plannedWork(reader, site);
            assertEquals(503, result.getStatusCode().value());
            assertNull(result.getBody());
        }
    }
}
