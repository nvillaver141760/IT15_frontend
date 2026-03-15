import React, { useState, useEffect, useCallback } from "react";
import "./Programs.css";
import { programsApi } from "../services/api";

const getStatusClass = (status) => {
  switch (status) {
    case "active":       return "status-active";
    case "phased-out":   return "status-phased-out";
    case "under-review": return "status-under-review";
    case "inactive":     return "status-inactive";
    default:             return "status-active";
  }
};

const getStatusLabel = (status) => {
  switch (status) {
    case "active":       return "Active";
    case "phased-out":   return "Phased Out";
    case "under-review": return "Under Review";
    case "inactive":     return "Inactive";
    default:             return status;
  }
};

const EMPTY_FORM = {
  code: "", name: "", type: "Bachelor's", duration: "4",
  total_units: "", status: "active", description: "",
};

export default function Programs() {
  const [programs,        setPrograms]        = useState([]);
  const [loading,         setLoading]         = useState(true);
  const [error,           setError]           = useState(null);
  const [viewType,        setViewType]        = useState("grid");
  const [filterStatus,    setFilterStatus]    = useState("all");
  const [searchTerm,      setSearchTerm]      = useState("");
  const [selectedId,      setSelectedId]      = useState(null);
  const [selectedProgram, setSelectedProgram] = useState(null);
  const [detailLoading,   setDetailLoading]   = useState(false);

  // Modal state
  const [showModal,   setShowModal]   = useState(false);
  const [modalMode,   setModalMode]   = useState("add"); // "add" | "edit"
  const [formData,    setFormData]    = useState(EMPTY_FORM);
  const [formError,   setFormError]   = useState("");
  const [formLoading, setFormLoading] = useState(false);

  // ── Fetch all programs ───────────────────────────────────────────────────────
  const fetchPrograms = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = {};
      if (filterStatus !== "all") params.status = filterStatus;
      if (searchTerm.trim())      params.search = searchTerm.trim();
      const res = await programsApi.getAll(params);
      setPrograms(res.data || []);
    } catch (err) {
      setError(err.message || "Failed to load programs");
    } finally {
      setLoading(false);
    }
  }, [filterStatus, searchTerm]);

  useEffect(() => {
    const timer = setTimeout(fetchPrograms, 300);
    return () => clearTimeout(timer);
  }, [fetchPrograms]);

  // ── View Details ─────────────────────────────────────────────────────────────
  const handleViewDetails = async (id) => {
    setDetailLoading(true);
    setSelectedId(id);
    try {
      const res = await programsApi.getById(id);
      setSelectedProgram(res.data);
    } catch (err) {
      setError("Failed to load program details");
      setSelectedId(null);
    } finally {
      setDetailLoading(false);
    }
  };

  // ── Open Add Modal ───────────────────────────────────────────────────────────
  const handleOpenAdd = () => {
    setFormData(EMPTY_FORM);
    setFormError("");
    setModalMode("add");
    setShowModal(true);
  };

  // ── Open Edit Modal ──────────────────────────────────────────────────────────
  const handleOpenEdit = (program) => {
    setFormData({
      code:        program.code        || "",
      name:        program.name        || "",
      type:        program.type        || "Bachelor's",
      duration:    program.duration    || "4",
      total_units: program.total_units || "",
      status:      program.status      || "active",
      description: program.description || "",
    });
    setFormError("");
    setModalMode("edit");
    setShowModal(true);
    // store id for update
    setSelectedId(program.id);
  };

  // ── Submit Form ──────────────────────────────────────────────────────────────
  const handleSubmit = async () => {
    setFormError("");
    if (!formData.code.trim())     { setFormError("Program code is required.");     return; }
    if (!formData.name.trim())     { setFormError("Program name is required.");     return; }
    if (!formData.type.trim())     { setFormError("Program type is required.");     return; }
    if (!formData.duration.trim()) { setFormError("Duration is required.");         return; }

    setFormLoading(true);
    try {
      const payload = {
        ...formData,
        total_units: formData.total_units ? parseInt(formData.total_units) : 0,
      };

      if (modalMode === "add") {
        await programsApi.create(payload);
      } else {
        await programsApi.update(selectedId, payload);
      }

      setShowModal(false);
      setSelectedId(null);
      fetchPrograms();
    } catch (err) {
      setFormError(err.message || "Something went wrong. Please try again.");
    } finally {
      setFormLoading(false);
    }
  };

  // ── Delete ───────────────────────────────────────────────────────────────────
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this program?")) return;
    try {
      await programsApi.delete(id);
      fetchPrograms();
    } catch (err) {
      setError(err.message || "Failed to delete program");
    }
  };

  // ── Stats ────────────────────────────────────────────────────────────────────
  const stats = {
    total:       programs.length,
    active:      programs.filter((p) => p.status === "active").length,
    phasedOut:   programs.filter((p) => p.status === "phased-out").length,
    underReview: programs.filter((p) => p.status === "under-review").length,
  };

  // ── Program Detail View ──────────────────────────────────────────────────────
  if (selectedId && selectedProgram && !showModal) {
    return (
      <div className="programs-container">
        <div className="programs-wrapper">
          <button
            onClick={() => { setSelectedId(null); setSelectedProgram(null); }}
            style={{
              background: "none", border: "1px solid #e2e8f0", borderRadius: 8,
              padding: "8px 16px", cursor: "pointer", marginBottom: 24,
              fontSize: 14, color: "#64748b", display: "flex", alignItems: "center", gap: 6,
            }}
          >
            ← Back to Programs
          </button>
          <div style={{ background: "#fff", borderRadius: 12, padding: 32, boxShadow: "0 1px 4px rgba(0,0,0,0.08)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24 }}>
              <div>
                <span style={{ background: "#6366f1", color: "#fff", padding: "4px 12px", borderRadius: 6, fontSize: 13, fontWeight: 700, marginBottom: 8, display: "inline-block" }}>
                  {selectedProgram.code}
                </span>
                <h2 style={{ margin: "8px 0 4px", fontSize: 22, fontWeight: 700, color: "#0f172a" }}>{selectedProgram.name}</h2>
                <p style={{ color: "#64748b", margin: 0 }}>{selectedProgram.description}</p>
              </div>
              <span className={`program-status-badge ${getStatusClass(selectedProgram.status)}`}>
                {getStatusLabel(selectedProgram.status)}
              </span>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginBottom: 32 }}>
              {[
                { label: "Type",        value: selectedProgram.type },
                { label: "Duration",    value: `${selectedProgram.duration} years` },
                { label: "Total Units", value: `${selectedProgram.total_units} units` },
              ].map((item) => (
                <div key={item.label} style={{ background: "#f8fafc", borderRadius: 8, padding: 16 }}>
                  <div style={{ fontSize: 12, color: "#94a3b8", marginBottom: 4 }}>{item.label}</div>
                  <div style={{ fontWeight: 600, color: "#0f172a" }}>{item.value}</div>
                </div>
              ))}
            </div>
            {selectedProgram.subjects && selectedProgram.subjects.length > 0 && (
              <>
                <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16, color: "#0f172a" }}>
                  Subjects ({selectedProgram.subjects.length})
                </h3>
                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                  <thead>
                    <tr style={{ background: "#f8fafc" }}>
                      {["Code", "Title", "Units", "Semester", "Term"].map((h) => (
                        <th key={h} style={{ padding: "10px 12px", textAlign: "left", fontSize: 12, color: "#64748b", fontWeight: 600 }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {selectedProgram.subjects.map((s) => (
                      <tr key={s.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                        <td style={{ padding: "10px 12px", fontWeight: 600, color: "#6366f1", fontSize: 13 }}>{s.code}</td>
                        <td style={{ padding: "10px 12px", fontSize: 14 }}>{s.title}</td>
                        <td style={{ padding: "10px 12px", fontSize: 14 }}>{s.units}</td>
                        <td style={{ padding: "10px 12px", fontSize: 14 }}>{s.semester}</td>
                        <td style={{ padding: "10px 12px", fontSize: 14 }}>{s.term}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (loading && programs.length === 0) {
    return (
      <div className="programs-container" style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: 400 }}>
        <div style={{ textAlign: "center", color: "#64748b" }}>
          <div style={{ fontSize: 32, marginBottom: 12 }}>⏳</div>
          <p>Loading programs...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="programs-container">
      <div className="programs-wrapper">

        {/* ── Header ── */}
        <div className="programs-header">
          <div>
            <h1 className="programs-title">Program Offerings</h1>
            <p className="programs-subtitle">{programs.length} programs found</p>
          </div>
          <button className="btn-programs" onClick={handleOpenAdd}>+ Add Program</button>
        </div>

        {/* ── Error Banner ── */}
        {error && (
          <div style={{ background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 8, padding: "12px 16px", marginBottom: 20, color: "#dc2626", fontSize: 14, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span>⚠️ {error}</span>
            <button onClick={fetchPrograms} style={{ background: "none", border: "none", cursor: "pointer", color: "#dc2626", fontWeight: 600 }}>Retry</button>
          </div>
        )}

        {/* ── Stats ── */}
        <div className="programs-stats">
          <div className="stat-box"><div className="stat-label">Total Programs</div><div className="stat-number">{stats.total}</div></div>
          <div className="stat-box active"><div className="stat-label">Active</div><div className="stat-number">{stats.active}</div></div>
          <div className="stat-box review"><div className="stat-label">Under Review</div><div className="stat-number">{stats.underReview}</div></div>
          <div className="stat-box phased"><div className="stat-label">Phased Out</div><div className="stat-number">{stats.phasedOut}</div></div>
        </div>

        {/* ── Filters ── */}
        <div className="programs-filter">
          <div className="filter-group" style={{ flex: 1, minWidth: "200px" }}>
            <label className="filter-label">Search Program</label>
            <input type="text" className="filter-input" placeholder="Search by code or name..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
          </div>
          <div className="filter-group" style={{ minWidth: "180px" }}>
            <label className="filter-label">Filter by Status</label>
            <select className="filter-select" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
              <option value="all">All Programs</option>
              <option value="active">Active</option>
              <option value="under-review">Under Review</option>
              <option value="phased-out">Phased Out</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
          <div className="filter-group" style={{ minWidth: "180px" }}>
            <label className="filter-label">View Type</label>
            <select className="filter-select" value={viewType} onChange={(e) => setViewType(e.target.value)}>
              <option value="grid">Card Grid</option>
              <option value="table">Table</option>
            </select>
          </div>
        </div>

        {/* ── Grid View ── */}
        {viewType === "grid" && (
          <div className="programs-grid">
            {programs.map((program) => (
              <div key={program.id} className="program-card">
                <div className="program-header">
                  <span className="program-code">{program.code}</span>
                  <span className={`program-status-badge ${getStatusClass(program.status)}`}>{getStatusLabel(program.status)}</span>
                </div>
                <h3 className="program-name">{program.name}</h3>
                <p style={{ fontSize: 13, color: "#64748b", marginBottom: 12, lineHeight: 1.5 }}>
                  {program.description ? program.description.substring(0, 80) + "..." : ""}
                </p>
                <div className="program-details">
                  <div className="program-detail-row">
                    <span className="program-detail-label">🎓</span>
                    <span className="program-type-badge">{program.type}</span>
                  </div>
                  <div className="program-detail-row">
                    <span className="program-detail-label">⏱</span>
                    <span className="program-detail-value">{program.duration} years</span>
                  </div>
                  <div className="program-detail-row">
                    <span className="program-detail-label">📋</span>
                    <span className="program-detail-value">{program.total_units} units</span>
                  </div>
                </div>
                <div className="program-actions">
                  <button className="btn-view" onClick={() => handleViewDetails(program.id)}>View Details</button>
                  <button className="btn-edit" onClick={() => handleOpenEdit(program)}>Edit</button>
                  <button onClick={() => handleDelete(program.id)} style={{ padding: "6px 12px", fontSize: 12, background: "#fee2e2", color: "#dc2626", border: "none", borderRadius: 6, cursor: "pointer", fontWeight: 600 }}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ── Table View ── */}
        {viewType === "table" && (
          <div className="programs-table-container">
            <table className="programs-table">
              <thead>
                <tr>
                  <th>Code</th><th>Program Name</th><th>Type</th><th>Duration</th><th>Units</th><th>Status</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {programs.map((program) => (
                  <tr key={program.id}>
                    <td className="table-code">{program.code}</td>
                    <td>{program.name}</td>
                    <td><span className="table-type">{program.type}</span></td>
                    <td>{program.duration} years</td>
                    <td>{program.total_units} units</td>
                    <td><span className={`table-status ${getStatusClass(program.status)}`}>{getStatusLabel(program.status)}</span></td>
                    <td style={{ display: "flex", gap: 6 }}>
                      <button className="btn-view" style={{ padding: "6px 12px", fontSize: 12 }} onClick={() => handleViewDetails(program.id)}>View</button>
                      <button className="btn-edit" style={{ padding: "6px 12px", fontSize: 12 }} onClick={() => handleOpenEdit(program)}>Edit</button>
                      <button onClick={() => handleDelete(program.id)} style={{ padding: "6px 10px", fontSize: 12, background: "#fee2e2", color: "#dc2626", border: "none", borderRadius: 6, cursor: "pointer" }}>Del</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && programs.length === 0 && (
          <div style={{ textAlign: "center", padding: "40px 20px" }}>
            <p style={{ fontSize: 16, color: "#64748b", fontWeight: 500 }}>No programs found matching your criteria.</p>
          </div>
        )}
      </div>

      {/* ── Add / Edit Modal ── */}
      {showModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
          <div style={{ background: "#fff", borderRadius: 16, padding: 32, width: "100%", maxWidth: 520, maxHeight: "90vh", overflowY: "auto", boxShadow: "0 20px 60px rgba(0,0,0,0.3)" }}>

            {/* Modal Header */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
              <h2 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: "#0f172a" }}>
                {modalMode === "add" ? "➕ Add New Program" : "✏️ Edit Program"}
              </h2>
              <button onClick={() => setShowModal(false)} style={{ background: "none", border: "none", fontSize: 22, cursor: "pointer", color: "#94a3b8" }}>✕</button>
            </div>

            {/* Form Error */}
            {formError && (
              <div style={{ background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 8, padding: "10px 14px", marginBottom: 16, color: "#dc2626", fontSize: 13 }}>
                ⚠️ {formError}
              </div>
            )}

            {/* Form Fields */}
            {[
              { label: "Program Code *",  key: "code",        type: "text",   placeholder: "e.g. BSIT" },
              { label: "Program Name *",  key: "name",        type: "text",   placeholder: "e.g. Bachelor of Science in Information Technology" },
              { label: "Duration *",      key: "duration",    type: "text",   placeholder: "e.g. 4 years" },
              { label: "Total Units",     key: "total_units", type: "number", placeholder: "e.g. 148" },
              { label: "Description",     key: "description", type: "textarea", placeholder: "Program description..." },
            ].map(({ label, key, type, placeholder }) => (
              <div key={key} style={{ marginBottom: 16 }}>
                <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 6 }}>{label}</label>
                {type === "textarea" ? (
                  <textarea
                    rows={3}
                    placeholder={placeholder}
                    value={formData[key]}
                    onChange={(e) => setFormData({ ...formData, [key]: e.target.value })}
                    style={{ width: "100%", padding: "10px 12px", borderRadius: 8, border: "1px solid #e2e8f0", fontSize: 14, resize: "vertical", boxSizing: "border-box" }}
                  />
                ) : (
                  <input
                    type={type}
                    placeholder={placeholder}
                    value={formData[key]}
                    onChange={(e) => setFormData({ ...formData, [key]: e.target.value })}
                    style={{ width: "100%", padding: "10px 12px", borderRadius: 8, border: "1px solid #e2e8f0", fontSize: 14, boxSizing: "border-box" }}
                  />
                )}
              </div>
            ))}

            {/* Type Select */}
            <div style={{ marginBottom: 16 }}>
              <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 6 }}>Program Type *</label>
              <select value={formData.type} onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                style={{ width: "100%", padding: "10px 12px", borderRadius: 8, border: "1px solid #e2e8f0", fontSize: 14 }}>
                <option>Bachelor's</option>
                <option>Master's</option>
                <option>Doctorate</option>
                <option>Diploma</option>
                <option>Certificate</option>
              </select>
            </div>

            {/* Status Select */}
            <div style={{ marginBottom: 24 }}>
              <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 6 }}>Status</label>
              <select value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                style={{ width: "100%", padding: "10px 12px", borderRadius: 8, border: "1px solid #e2e8f0", fontSize: 14 }}>
                <option value="active">Active</option>
                <option value="under-review">Under Review</option>
                <option value="phased-out">Phased Out</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>

            {/* Buttons */}
            <div style={{ display: "flex", gap: 12, justifyContent: "flex-end" }}>
              <button onClick={() => setShowModal(false)} style={{ padding: "10px 20px", borderRadius: 8, border: "1px solid #e2e8f0", background: "#fff", cursor: "pointer", fontSize: 14, color: "#64748b" }}>
                Cancel
              </button>
              <button onClick={handleSubmit} disabled={formLoading}
                style={{ padding: "10px 24px", borderRadius: 8, border: "none", background: formLoading ? "#94a3b8" : "#6366f1", color: "#fff", cursor: formLoading ? "not-allowed" : "pointer", fontSize: 14, fontWeight: 600 }}>
                {formLoading ? "Saving..." : modalMode === "add" ? "Save Program" : "Update Program"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
