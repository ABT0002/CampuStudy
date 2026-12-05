
import { useState } from "react";

const initialForm = {
  subject: "",
  day: "Monday",
  time: "15:00",
  location: "",
  maxSize: 4,
  expertiseLevel: "Beginner",
  studyPreference: "Collaborative",
};

function CreateGroup({ onCancel, onCreated }) {
  const [form, setForm] = useState({ ...initialForm });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function formatMeetingTime(day, time) {
    const [hours, minutes] = time.split(":").map(Number);
    const period = hours >= 12 ? "PM" : "AM";
    const displayHour = hours % 12 || 12;

    return `${day}, ${displayHour}:${String(minutes).padStart(2, "0")} ${period}`;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!form.subject.trim() || !form.location.trim()) {
      setError("Please enter a subject and location.");
      return;
    }

    const maxSize = Number(form.maxSize);

    if (!Number.isInteger(maxSize) || maxSize < 2) {
      setError("Group size must be at least 2.");
      return;
    }

    const payload = {
      subject: form.subject.trim(),
      meetingTime: formatMeetingTime(form.day, form.time),
      location: form.location.trim(),
      maxSize,
      expertiseLevel: form.expertiseLevel.toLowerCase(),
      studyPreference: form.studyPreference,
    };

    setSubmitting(true);

    try {
      const response = await fetch("/api/study-groups", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Unable to create study group."
        );
      }

      if (!data.studyGroup) {
        throw new Error("The server did not return the new group.");
      }

      onCreated(data.studyGroup);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="search-panel create-group-panel">
      <div className="panel-heading">
        <h2>Create a Study Group</h2>
        <p>
          Fill out the details below to start a new study group.
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="filters-grid">
          <div className="filter-field">
            <label htmlFor="create-subject">
              Course or Subject
            </label>
            <input
              id="create-subject"
              name="subject"
              type="text"
              placeholder="e.g. CS 1501"
              value={form.subject}
              onChange={handleChange}
              maxLength={100}
              required
            />
          </div>

          <div className="filter-field">
            <label htmlFor="create-day">Meeting Day</label>
            <select
              id="create-day"
              name="day"
              value={form.day}
              onChange={handleChange}
              required
            >
              {[
                "Monday",
                "Tuesday",
                "Wednesday",
                "Thursday",
                "Friday",
                "Saturday",
                "Sunday",
              ].map((day) => (
                <option key={day} value={day}>
                  {day}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-field">
            <label htmlFor="create-time">
              Meeting Time
            </label>
            <input
              id="create-time"
              name="time"
              type="time"
              value={form.time}
              onChange={handleChange}
              required
            />
          </div>

          <div className="filter-field">
            <label htmlFor="create-location">
              Location
            </label>
            <input
              id="create-location"
              name="location"
              type="text"
              placeholder="e.g. Hillman Library"
              value={form.location}
              onChange={handleChange}
              maxLength={150}
              required
            />
          </div>

          <div className="filter-field">
            <label htmlFor="create-max-size">
              Maximum Group Size
            </label>
            <input
              id="create-max-size"
              name="maxSize"
              type="number"
              min="2"
              max="50"
              step="1"
              value={form.maxSize}
              onChange={handleChange}
              required
            />
          </div>

          <div className="filter-field">
            <label htmlFor="create-expertise">
              Expertise Level
            </label>
            <select
              id="create-expertise"
              name="expertiseLevel"
              value={form.expertiseLevel}
              onChange={handleChange}
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>

          <div className="filter-field">
            <label htmlFor="create-preference">
              Study Preference
            </label>
            <select
              id="create-preference"
              name="studyPreference"
              value={form.studyPreference}
              onChange={handleChange}
            >
              <option value="Collaborative">
                Collaborative
              </option>
              <option value="Quiet">Quiet</option>
            </select>
          </div>
        </div>

        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}

        <div className="search-actions">
          <button
            type="submit"
            className="search-button"
            disabled={submitting}
          >
            {submitting ? "Creating..." : "Create Group"}
          </button>

          <button
            type="button"
            className="reset-button"
            onClick={onCancel}
            disabled={submitting}
          >
            Cancel
          </button>
        </div>
      </form>
    </section>
  );
}

export default CreateGroup;
