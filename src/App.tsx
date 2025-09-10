import React, { useState, useEffect } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";

type MonEvenement = {
  id: string;
  title: string;
  start: string;
  end?: string;
  allDay?: boolean;
  lieu?: string;
  description?: string;
};

const App: React.FC = () => {
  const [events, setEvents] = useState<MonEvenement[]>(() => {
    const saved = localStorage.getItem("events");
    return saved ? JSON.parse(saved) : [];
  });

  const [showModal, setShowModal] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<MonEvenement | null>(null);
  const [newEvent, setNewEvent] = useState({
    title: "",
    start: "",
    end: "",
    lieu: "",
    description: "",
  });

  // Sauvegarde locale
  useEffect(() => {
    localStorage.setItem("events", JSON.stringify(events));
  }, [events]);

  // Format date pour input
  const formatForInput = (date: string | undefined) => {
    if (!date) return "";
    const d = new Date(date);
    const pad = (n: number) => n.toString().padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(
      d.getDate()
    )}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };

  // Drag & Drop
  // Drag & Drop avec suppression automatique si la plage est invalide
  const handleEventDrop = (info: any) => {
    const start = new Date(info.event.start!);
    const end = info.event.end ? new Date(info.event.end) : start;

    // Si start >= end, on supprime l'événement
    if (start >= end) {
      setEvents(events.filter((e) => e.id !== info.event.id));
      if (selectedEvent?.id === info.event.id) setSelectedEvent(null);
      return;
    }

    // Sinon, mise à jour normale
    const updatedEvents = events.map((event) =>
      event.id === info.event.id
        ? {
            ...event,
            start: info.event.startStr,
            end: info.event.endStr,
          }
        : event
    );
    setEvents(updatedEvents);
  };

  // Resize avec suppression automatique si la plage est invalide
  const handleEventResize = (info: any) => {
    const start = new Date(info.event.start!);
    const end = info.event.end ? new Date(info.event.end) : start;

    if (start >= end) {
      setEvents(events.filter((e) => e.id !== info.event.id));
      if (selectedEvent?.id === info.event.id) setSelectedEvent(null);
      return;
    }

    const updatedEvents = events.map((event) =>
      event.id === info.event.id
        ? {
            ...event,
            start: info.event.startStr,
            end: info.event.endStr,
          }
        : event
    );
    setEvents(updatedEvents);
  };

  // Ajouter
  const handleAddEvent = () => {
    if (!newEvent.title || !newEvent.start)
      return alert("Veuillez remplir le titre et la date de début");

    const eventToAdd: MonEvenement = {
      id: Date.now().toString(),
      title: newEvent.title,
      start: newEvent.start,
      end: newEvent.end || undefined,
      lieu: newEvent.lieu,
      description: newEvent.description,
    };
    setEvents([...events, eventToAdd]);
    setNewEvent({ title: "", start: "", end: "", lieu: "", description: "" });
    setShowModal(false);
  };

  // Modifier
  const handleUpdateEvent = () => {
    if (!selectedEvent) return;
    const updatedEvents = events.map((event) =>
      event.id === selectedEvent.id
        ? {
            ...event,
            title: newEvent.title,
            start: newEvent.start,
            end: newEvent.end || undefined,
            lieu: newEvent.lieu,
            description: newEvent.description,
          }
        : event
    );
    setEvents(updatedEvents);
    setSelectedEvent(null);
    setNewEvent({ title: "", start: "", end: "", lieu: "", description: "" });
    setShowModal(false);
  };

  // Supprimer
  const handleDeleteEvent = () => {
    if (!selectedEvent) return;
    const updatedEvents = events.filter(
      (event) => event.id !== selectedEvent.id
    );
    setEvents(updatedEvents);
    setSelectedEvent(null);
    setNewEvent({ title: "", start: "", end: "", lieu: "", description: "" });
    setShowModal(false);
  };

  // Clic sur un event
  const handleEventClick = (info: any) => {
    const ev = events.find((e) => e.id === info.event.id);
    if (!ev) return;

    setSelectedEvent(ev);
    setNewEvent({
      title: ev.title,
      start: formatForInput(ev.start),
      end: formatForInput(ev.end),
      lieu: ev.lieu || "",
      description: ev.description || "",
    });
    setShowModal(true);
  };

  return (
    <div className="container mx-auto p-4">
      <div className="flex justify-between items-center mb-4 bg-orange-200 p-4 rounded">
        <h1 className="text-2xl font-bold">Planning</h1>
        <button
          className="bg-orange-500 text-white px-4 py-2 rounded hover:bg-orange-600"
          onClick={() => {
            setSelectedEvent(null);
            setNewEvent({
              title: "",
              start: "",
              end: "",
              lieu: "",
              description: "",
            });
            setShowModal(true);
          }}
        >
          Ajouter un événement
        </button>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 flex items-center justify-center  bg-opacity-30 z-50">
          <div className="bg-white rounded p-6 w-100 max-w-md shadow-lg">
            <h2 className="text-xl font-bold mb-4">
              {selectedEvent ? "Modifier l'événement" : "Nouvel événement"}
            </h2>
            <input
              type="text"
              placeholder="Titre"
              className="w-full border p-2 mb-2 rounded"
              value={newEvent.title}
              onChange={(e) =>
                setNewEvent({ ...newEvent, title: e.target.value })
              }
            />
            <input
              type="datetime-local"
              className="w-full border p-2 mb-2 rounded"
              value={newEvent.start}
              onChange={(e) =>
                setNewEvent({ ...newEvent, start: e.target.value })
              }
            />
            <input
              type="datetime-local"
              className="w-full border p-2 mb-2 rounded"
              value={newEvent.end}
              onChange={(e) =>
                setNewEvent({ ...newEvent, end: e.target.value })
              }
            />
            <input
              type="text"
              placeholder="Lieu"
              className="w-full border p-2 mb-2 rounded"
              value={newEvent.lieu}
              onChange={(e) =>
                setNewEvent({ ...newEvent, lieu: e.target.value })
              }
            />
            <textarea
              placeholder="Description"
              className="w-full border p-2 mb-4 rounded"
              value={newEvent.description}
              onChange={(e) =>
                setNewEvent({ ...newEvent, description: e.target.value })
              }
            />

            <div className="flex justify-between">
              {selectedEvent && (
                <button
                  className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
                  onClick={handleDeleteEvent}
                >
                  Supprimer
                </button>
              )}
              <div className="flex gap-2 ml-auto">
                <button
                  className="bg-gray-300 px-4 py-2 rounded hover:bg-gray-400"
                  onClick={() => setShowModal(false)}
                >
                  Annuler
                </button>
                <button
                  className="bg-orange-500 text-white px-4 py-2 rounded hover:bg-orange-600"
                  onClick={selectedEvent ? handleUpdateEvent : handleAddEvent}
                >
                  {selectedEvent ? "Modifier" : "Ajouter"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Calendrier */}
      <div className="bg-white p-4 rounded shadow">
        <FullCalendar
          timeZone="Africa/Dakar"
          plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
          initialView="timeGridWeek"
          headerToolbar={{
            left: "prev,next today",
            center: "title",
            right: "dayGridMonth,timeGridWeek,timeGridDay",
          }}
          buttonText={{
            today: "Aujourd'hui",
            month: "Mois",
            week: "Semaine",
            day: "Jour",
          }}
          editable={true}
          selectable={true}
          events={events}
          eventDrop={handleEventDrop}
          eventResize={handleEventResize}
          eventClick={handleEventClick}
          eventContent={(eventInfo) => {
            const ext = eventInfo.event.extendedProps as any;
            if (!eventInfo.event.start || !eventInfo.event.end) return null;

            const start = new Date(eventInfo.event.start);
            const end = new Date(eventInfo.event.end);

            const fmt = new Intl.DateTimeFormat("fr-FR", {
              hour: "2-digit",
              minute: "2-digit",
              timeZone: "Africa/Dakar",
              hour12: false,
            });

            const startText = fmt.format(start).replace(":00", "h");
            const endText = fmt.format(end).replace(":00", "h");
            const plageHoraire = `${startText} - ${endText}`;

            return (
              <div className="w-full h-full p-2 text-white bg-orange-500 rounded shadow flex flex-col justify-center cursor-pointer">
                <p className="font-bold text-lg truncate">
                  {eventInfo.event.title}
                </p>
                <p className="text-sm">{plageHoraire}</p>
                {ext.lieu && <p className="text-sm">{ext.lieu}</p>}
                {ext.description && (
                  <p className="text-xs italic">{ext.description}</p>
                )}
              </div>
            );
          }}
        />
      </div>
    </div>
  );
};

export default App;
