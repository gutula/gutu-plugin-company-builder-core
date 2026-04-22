import {
  BuilderCanvas,
  BuilderHost,
  BuilderInspector,
  BuilderPalette,
  createBuilderPanelLayout
} from "@platform/admin-builders";

import { listCompanyAssignmentSummaries, listDepartments, listWorkQueues } from "../../services/main.service";

export function DepartmentBuilderPage() {
  const departments = listDepartments();
  const queues = listWorkQueues();
  const assignments = listCompanyAssignmentSummaries();

  return (
    <BuilderHost
      layout={createBuilderPanelLayout({
        left: "palette",
        center: "canvas",
        right: "inspector"
      })}
      palette={<BuilderPalette items={departments.map((department) => ({ id: department.id, label: department.label }))} />}
      canvas={
        <BuilderCanvas title="Department orchestration canvas">
          <div className="awb-form-card">
            <h3 className="awb-panel-title">Queue design</h3>
            <div className="awb-table">
              {queues.map((queue) => (
                <div key={queue.id} className="awb-table-row">
                  <strong>{queue.label}</strong>
                  <span>{queue.activeRuns} active</span>
                  <span>{queue.pendingApprovals} approvals</span>
                </div>
              ))}
            </div>
          </div>
          <div className="awb-form-card">
            <h3 className="awb-panel-title">Skill and profile coverage</h3>
            <div className="awb-table">
              {assignments
                .filter(
                  (assignment) =>
                    assignment.targetType === "department" || assignment.targetType === "role"
                )
                .map((assignment) => (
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
        <BuilderInspector title="Operating constraints">
          <div className="awb-form-card">
            <h3 className="awb-panel-title">Department promises</h3>
            <ul className="awb-check-list">
              <li>Typed workflows route work through classification, execution, approval, verification, and recovery.</li>
              <li>Duplicate submissions reuse the existing intake instead of cloning work.</li>
              <li>Cross-tenant submissions are rejected before queue state changes.</li>
              <li>Required skills must map to a published agent profile before risky work can leave recovery.</li>
            </ul>
          </div>
        </BuilderInspector>
      }
    />
  );
}
