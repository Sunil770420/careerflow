import { useEffect, useMemo, useState } from 'react';
import { DndContext, useDraggable, useDroppable } from '@dnd-kit/core';
import api from '../api/axios.js';

const statuses = ['Applied', 'Screening', 'Interview', 'Offer', 'Rejected'];

const Kanban = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchApplications = async () => {
    try {
      const { data } = await api.get('/applications');
      setApplications(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  const groupedApplications = useMemo(() => {
    return statuses.reduce((acc, status) => {
      acc[status] = applications.filter((app) => app.status === status);
      return acc;
    }, {});
  }, [applications]);

  const handleDragEnd = async (event) => {
    const { active, over } = event;

    if (!over) return;

    const applicationId = active.id;
    const newStatus = over.id;

    if (!statuses.includes(newStatus)) return;

    const selectedApplication = applications.find((app) => app._id === applicationId);

    if (!selectedApplication || selectedApplication.status === newStatus) return;

    const oldApplications = applications;

    setApplications((prev) =>
      prev.map((app) =>
        app._id === applicationId ? { ...app, status: newStatus } : app
      )
    );

    try {
      await api.put(`/applications/${applicationId}`, {
        ...selectedApplication,
        status: newStatus
      });
    } catch (error) {
      setApplications(oldApplications);
      alert(error.response?.data?.message || 'Status update failed');
    }
  };

  if (loading) {
    return <main className="page-container">Loading...</main>;
  }

  return (
    <main className="page-container">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm text-slate-500">Drag and update application status</p>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            Kanban Board
          </h1>
        </div>

        <p className="rounded-full bg-slate-100 px-4 py-2 text-sm text-slate-600">
          {applications.length} applications
        </p>
      </div>

      <DndContext onDragEnd={handleDragEnd}>
        <section className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {statuses.map((status) => (
            <KanbanColumn
              key={status}
              status={status}
              applications={groupedApplications[status] || []}
            />
          ))}
        </section>
      </DndContext>
    </main>
  );
};

const KanbanColumn = ({ status, applications }) => {
  const { setNodeRef, isOver } = useDroppable({
    id: status
  });

  return (
    <div
      ref={setNodeRef}
      className={`min-h-[260px] rounded-2xl border bg-white p-4 shadow-sm sm:min-h-[340px] ${
        isOver ? 'ring-2 ring-slate-900' : ''
      }`}
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="truncate font-semibold text-slate-900">{status}</h2>

        <span className="shrink-0 rounded-full bg-slate-100 px-2 py-1 text-xs text-slate-600">
          {applications.length}
        </span>
      </div>

      <div className="space-y-3">
        {applications.map((app) => (
          <KanbanCard key={app._id} application={app} />
        ))}

        {applications.length === 0 && (
          <p className="rounded-xl border border-dashed p-4 text-sm text-slate-400">
            Drop applications here
          </p>
        )}
      </div>
    </div>
  );
};

const KanbanCard = ({ application }) => {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({
      id: application._id
    });

  const style = {
    touchAction: 'none',
    transform: transform
      ? `translate3d(${transform.x}px, ${transform.y}px, 0)`
      : undefined,
    opacity: isDragging ? 0.6 : 1,
    zIndex: isDragging ? 50 : 'auto'
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className="cursor-grab rounded-xl border bg-slate-50 p-4 shadow-sm active:cursor-grabbing"
    >
      <p className="break-words font-semibold text-slate-900">
        {application.role}
      </p>

      <p className="mt-1 break-words text-sm text-slate-600">
        {application.companyName}
      </p>

      <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-500">
        {application.location && (
          <span className="rounded-full bg-white px-2 py-1">
            {application.location}
          </span>
        )}

        {application.salaryRange && (
          <span className="rounded-full bg-white px-2 py-1">
            {application.salaryRange}
          </span>
        )}
      </div>
    </div>
  );
};

export default Kanban;