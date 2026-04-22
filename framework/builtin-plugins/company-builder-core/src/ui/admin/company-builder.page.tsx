import {
  BuilderCanvas,
  BuilderHost,
  BuilderInspector,
  BuilderPalette,
  createBuilderPanelLayout
} from "@platform/admin-builders";

import {
  listCompanyAssignmentSummaries,
  listCompanyTemplates,
  listOperatingModelRevisions,
  listOperatingModels,
  listRoles
} from "../../services/main.service";

export function CompanyBuilderPage() {
  const models = listOperatingModels();
  const roles = listRoles();
  const revisions = listOperatingModelRevisions().slice(0, 6);
  const templates = listCompanyTemplates().slice(0, 6);
  const assignments = listCompanyAssignmentSummaries().slice(0, 6);

  return (
    <BuilderHost
      layout={createBuilderPanelLayout({
        left: "palette",
        center: "canvas",
        right: "inspector"
      })}
      palette={<BuilderPalette items={models.map((model) => ({ id: model.id, label: model.label }))} />}
      canvas={
        <BuilderCanvas title="Operating model canvas">
          <div className="awb-form-card">
            <h3 className="awb-panel-title">Pack 0 composition rules</h3>
            <ul className="awb-check-list">
              <li>Operating models compose AI runs, retrieval diagnostics, release gates, and department queues.</li>
              <li>Departments never re-own tenant, workflow, job, memory, skills, or connector primitives.</li>
              <li>Publishing requires a staged revision, passing release gate, visible knowledge freshness, and assignment evidence.</li>
            </ul>
            <div className="awb-table">
              {revisions.map((revision) => (
                <div key={revision.id} className="awb-table-row">
                  <strong>{revision.operatingModelId}</strong>
                  <span>v{revision.revision}</span>
                  <span>{revision.stage}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="awb-form-card">
            <h3 className="awb-panel-title">Installed templates</h3>
            <div className="awb-table">
              {templates.map((template) => (
                <div key={template.id} className="awb-table-row">
                  <strong>{template.label}</strong>
                  <span>{template.signatureStatus}</span>
                  <span>{template.skillIds.length} skills</span>
                </div>
              ))}
            </div>
          </div>
          <div className="awb-form-card">
            <h3 className="awb-panel-title">Assignment coverage</h3>
            <div className="awb-table">
              {assignments.map((assignment) => (
                <div key={assignment.id} className="awb-table-row">
                  <strong>{assignment.targetId}</strong>
                  <span>{assignment.requiredSkillCount} required</span>
                  <span>{assignment.agentProfileCount} profiles</span>
                </div>
              ))}
            </div>
          </div>
        </BuilderCanvas>
      }
      inspector={
        <BuilderInspector title="Roles and governance">
          <div className="awb-form-card">
            <h3 className="awb-panel-title">Published roles</h3>
            <ul className="awb-check-list">
              {roles.map((role) => (
                <li key={role.id}>
                  {role.label} {"->"} {role.escalationQueue}
                </li>
              ))}
            </ul>
          </div>
          <div className="awb-form-card">
            <h3 className="awb-panel-title">Stage blockers to watch</h3>
            <ul className="awb-check-list">
              <li>Blocked eval gates hold publishes even when templates and roles are ready.</li>
              <li>Stale knowledge freshness keeps staged revisions from turning into stable releases.</li>
              <li>Missing skill-to-profile coverage pushes high-risk intake into recovery instead of blind execution.</li>
            </ul>
          </div>
        </BuilderInspector>
      }
    />
  );
}
