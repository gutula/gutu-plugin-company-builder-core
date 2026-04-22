import { ChartSurface, createBarChartOption } from "@platform/chart";
import { ObjectHeader, formatPlatformDateTime } from "@platform/ui";

import {
  getCompanyOverview,
  listCompanyTemplates,
  listOperatingModels,
  listWorkIntakes
} from "../../services/main.service";

export function CompanyOverviewPage() {
  const overview = getCompanyOverview();
  const operatingModels = listOperatingModels();
  const workIntakes = listWorkIntakes().slice(0, 6);
  const templates = listCompanyTemplates().slice(0, 4);

  return (
    <section data-plugin-page="company-builder-overview" className="awb-surface-stack">
      <ObjectHeader
        title="Company Builder Control Room"
        subtitle="Governed operating models, department queues, AI approvals, freshness, and release gates in one place."
      />
      <div className="awb-inline-grid awb-inline-grid-4">
        <div className="awb-mini-stat">
          <span className="awb-mini-stat-label">Operating models</span>
          <strong className="awb-mini-stat-value">{overview.totals.operatingModels}</strong>
        </div>
        <div className="awb-mini-stat">
          <span className="awb-mini-stat-label">Departments</span>
          <strong className="awb-mini-stat-value">{overview.totals.departments}</strong>
        </div>
        <div className="awb-mini-stat">
          <span className="awb-mini-stat-label">Waiting approvals</span>
          <strong className="awb-mini-stat-value">{overview.totals.waitingApprovals}</strong>
        </div>
        <div className="awb-mini-stat">
          <span className="awb-mini-stat-label">Recovery cases</span>
          <strong className="awb-mini-stat-value">{overview.totals.recovery}</strong>
        </div>
        <div className="awb-mini-stat">
          <span className="awb-mini-stat-label">Templates</span>
          <strong className="awb-mini-stat-value">{overview.totals.templates}</strong>
        </div>
        <div className="awb-mini-stat">
          <span className="awb-mini-stat-label">Skills</span>
          <strong className="awb-mini-stat-value">{overview.totals.governedSkills}</strong>
        </div>
        <div className="awb-mini-stat">
          <span className="awb-mini-stat-label">Connectors</span>
          <strong className="awb-mini-stat-value">{overview.totals.connectors}</strong>
        </div>
        <div className="awb-mini-stat">
          <span className="awb-mini-stat-label">Routines</span>
          <strong className="awb-mini-stat-value">{overview.totals.routines}</strong>
        </div>
      </div>
      <ChartSurface
        title="Department queue pressure"
        option={createBarChartOption({
          title: "Department queue pressure",
          labels: overview.queues.map((queue) => queue.label),
          series: [
            {
              name: "Active runs",
              data: overview.queues.map((queue) => queue.activeRuns)
            },
            {
              name: "Pending approvals",
              data: overview.queues.map((queue) => queue.pendingApprovals)
            }
          ]
        })}
      />
      <div className="awb-inline-grid awb-inline-grid-2">
        {overview.queues.map((queue) => (
          <div key={queue.id} className="awb-form-card">
            <h3 className="awb-panel-title">{queue.label}</h3>
            <dl className="awb-detail-grid">
              <div>
                <dt>Active runs</dt>
                <dd>{queue.activeRuns}</dd>
              </div>
              <div>
                <dt>Approvals</dt>
                <dd>{queue.pendingApprovals}</dd>
              </div>
              <div>
                <dt>Escalated</dt>
                <dd>{queue.escalatedRuns}</dd>
              </div>
              <div>
                <dt>Knowledge</dt>
                <dd>{queue.knowledgeFreshness}</dd>
              </div>
              <div>
                <dt>Eval gate</dt>
                <dd>{queue.evalGateStatus}</dd>
              </div>
              <div>
                <dt>Updated</dt>
                <dd>{formatPlatformDateTime(queue.updatedAt)}</dd>
              </div>
            </dl>
          </div>
        ))}
      </div>
      <div className="awb-inline-grid awb-inline-grid-2">
        <div className="awb-form-card">
          <h3 className="awb-panel-title">Operating model releases</h3>
          <div className="awb-table">
            {operatingModels.map((model) => (
              <div key={model.id} className="awb-table-row">
                <strong>{model.label}</strong>
                <span>{model.status}</span>
                <span>v{model.version}</span>
                <span>{model.publishedAt ? formatPlatformDateTime(model.publishedAt) : "Draft"}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="awb-form-card">
          <h3 className="awb-panel-title">Recent work intakes</h3>
          <div className="awb-table">
            {workIntakes.map((intake) => (
              <div key={intake.id} className="awb-table-row">
                <strong>{intake.title}</strong>
                <span>{intake.status}</span>
                <span>{intake.workflowState}</span>
                <span>{formatPlatformDateTime(intake.updatedAt)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="awb-form-card">
        <h3 className="awb-panel-title">Installed company templates</h3>
        <div className="awb-table">
          {templates.map((template) => (
            <div key={template.id} className="awb-table-row">
              <strong>{template.label}</strong>
              <span>{template.signatureStatus}</span>
              <span>{template.skillIds.length} skills</span>
              <span>{template.agentProfileIds.length} profiles</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
