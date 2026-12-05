
import { useEffect, useState } from "react";
import "./App.css";
import GroupDetails from "./GroupDetails.jsx";
import CreateGroup from "./CreateGroup.jsx";


function convertBackendGroup(group) {
  const meeting = group.meeting_time || "";
  const days = [
    "Monday", "Tuesday", "Wednesday", "Thursday",
    "Friday", "Saturday", "Sunday"
  ];

  const day = days.find((d) =>
    meeting.toLowerCase().includes(d.toLowerCase())
  ) || "";

  const time = day
    ? meeting.replace(new RegExp(day, "i"), "").replace(/^[,\s-]+/, "").trim()
    : meeting;

  let period = "";
  const match = time.match(/(\d{1,2})(?::\d{2})?\s*(AM|PM)/i);

  if (match) {
    const hour = Number(match[1]) % 12 +
      (match[2].toUpperCase() === "PM" ? 12 : 0);

    period = hour < 12 ? "Morning" : hour < 17 ? "Afternoon" : "Evening";
  }

  return {
    id: group.id,
    course: group.subject,
    subject: group.subject,
    day,
    time,
    period,
    location: group.location,
    maxSize: group.max_size,
    expertise: group.expertise_level
      ? group.expertise_level.charAt(0).toUpperCase() +
        group.expertise_level.slice(1)
      : "",
    preference: group.study_preference || "",
  };
}


const emptyFilters = {
  course: "",
  day: "",
  period: "",
  location: "",
  maxSize: "",
  expertise: "",
  preference: "",
};

function App() {
  const [studyGroups, setStudyGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState("");
  const [filters, setFilters] = useState({ ...emptyFilters });
  const [appliedFilters, setAppliedFilters] = useState({ ...emptyFilters });

  // which group the student clicked "View details" on, starts as null (nothing clicked), which shows the search page
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [showCreateForm, setShowCreateForm] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadGroups() {
      try {
        const response = await fetch("/api/study-groups");

        if (!response.ok) {
          throw new Error("Unable to load study groups.");
        }

        const data = await response.json();

        if (!Array.isArray(data.studyGroups)) {
          throw new Error("Unexpected response from server.");
        }

        if (active) {
          setStudyGroups(data.studyGroups.map(convertBackendGroup));
          setApiError("");
        }
      } catch (error) {
        if (active) {
          setApiError(error.message);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadGroups();

    return () => {
      active = false;
    };
  }, []);


  function updateFilter(event) {
    const { name, value } = event.target;

    setFilters((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function handleSearch(event) {
    event.preventDefault();
    setAppliedFilters({ ...filters });
  }

  function handleReset() {
    setFilters({ ...emptyFilters });
    setAppliedFilters({ ...emptyFilters });
  }

  function handleGroupCreated(newGroup) {
  setStudyGroups((previous) => [
    convertBackendGroup(newGroup),
    ...previous,
  ]);

  setFilters({ ...emptyFilters });
  setAppliedFilters({ ...emptyFilters });
  setShowCreateForm(false);
}

  // when a group is selected, show its details page instead of the search page
  if (selectedGroup) {
    return (
      <main className="campus-app">
        <div className="campus-container">
          <GroupDetails
            group={selectedGroup}
            onBack={() => setSelectedGroup(null)}
          />
        </div>
      </main>
    );
  }

  const matchingGroups = studyGroups.filter((group) => {
    const query = appliedFilters.course.trim().toLowerCase();

    const matchesCourse =
      !query ||
      group.course.toLowerCase().includes(query) ||
      group.subject.toLowerCase().includes(query);

    const matchesDay =
      !appliedFilters.day || group.day === appliedFilters.day;

    const matchesPeriod =
      !appliedFilters.period ||
      group.period === appliedFilters.period;

    const matchesLocation =
      !appliedFilters.location ||
      group.location === appliedFilters.location;

    const matchesSize =
      !appliedFilters.maxSize ||
      group.maxSize <= Number(appliedFilters.maxSize);

    const matchesExpertise =
      !appliedFilters.expertise ||
      group.expertise === appliedFilters.expertise;

    const matchesPreference =
      !appliedFilters.preference ||
      group.preference === appliedFilters.preference;

    return (
      matchesCourse &&
      matchesDay &&
      matchesPeriod &&
      matchesLocation &&
      matchesSize &&
      matchesExpertise &&
      matchesPreference
    );
  });

  return (
    <main className="campus-app">
      <header className="campus-header">
        <div className="campus-brand">
          <span className="brand-symbol" aria-hidden="true">
            C
          </span>
          <span>CampuStudy</span>
        </div>
        <span className="prototype-label">Pitt Study Groups</span>
      </header>

      <div className="campus-container">
        <section className="welcome-section">
          <span className="section-eyebrow">STUDY TOGETHER</span>
          <h1>Find your study group.</h1>
          <p>
            Connect with Pitt students studying the same subjects.
            Search for groups that match your schedule and preferences.
          </p>
        </section>

      <div className="create-group-toolbar">
        <button
          type="button"
          className="search-button"
          onClick={() => setShowCreateForm((previous) => !previous)}
        >
          {showCreateForm ? "Hide Create Group" : "+ Create Study Group"}
        </button>
      </div>

      {showCreateForm && (
        <CreateGroup
          onCancel={() => setShowCreateForm(false)}
          onCreated={handleGroupCreated}
        />
      )}

        <section className="search-panel" aria-labelledby="search-heading">
          <div className="panel-heading">
            <h2 id="search-heading">Search Study Groups</h2>
            <p>Choose your preferences to find compatible groups.</p>
          </div>

          <form onSubmit={handleSearch}>
            <div className="filters-grid">
              <div className="filter-field">
                <label htmlFor="course">Course or Subject</label>
                <input
                  id="course"
                  name="course"
                  type="search"
                  placeholder="e.g. CS 1501"
                  value={filters.course}
                  onChange={updateFilter}
                />
              </div>

              <div className="filter-field">
                <label htmlFor="day">Meeting Day</label>
                <select
                  id="day"
                  name="day"
                  value={filters.day}
                  onChange={updateFilter}
                >
                  <option value="">Any day</option>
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
                <label htmlFor="period">Meeting Time</label>
                <select
                  id="period"
                  name="period"
                  value={filters.period}
                  onChange={updateFilter}
                >
                  <option value="">Any time</option>
                  <option value="Morning">Morning</option>
                  <option value="Afternoon">Afternoon</option>
                  <option value="Evening">Evening</option>
                </select>
              </div>

              <div className="filter-field">
                <label htmlFor="location">Location</label>
                <select
                  id="location"
                  name="location"
                  value={filters.location}
                  onChange={updateFilter}
                >
                  <option value="">Any location</option>
                  {[...new Set(studyGroups.map((g) => g.location))]
                    .sort()
                    .map((location) => (
                      <option key={location} value={location}>
                        {location}
                      </option>
                    ))}
                </select>
              </div>

              <div className="filter-field">
                <label htmlFor="maxSize">Maximum Group Size</label>
                <select
                  id="maxSize"
                  name="maxSize"
                  value={filters.maxSize}
                  onChange={updateFilter}
                >
                  <option value="">Any size</option>
                  <option value="4">Up to 4 students</option>
                  <option value="5">Up to 5 students</option>
                  <option value="6">Up to 6 students</option>
                  <option value="8">Up to 8 students</option>
                </select>
              </div>

              <div className="filter-field">
                <label htmlFor="expertise">Expertise Level</label>
                <select
                  id="expertise"
                  name="expertise"
                  value={filters.expertise}
                  onChange={updateFilter}
                >
                  <option value="">Any level</option>
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </div>

              <div className="filter-field">
                <label htmlFor="preference">Study Preference</label>
                <select
                  id="preference"
                  name="preference"
                  value={filters.preference}
                  onChange={updateFilter}
                >
                  <option value="">Any preference</option>
                  <option value="Independent">Independent</option>
                  <option value="Collaborative">Collaborative</option>
                </select>
              </div>
            </div>

            <div className="search-actions">
              <button type="submit" className="search-button">
                Search Groups
              </button>
              <button
                type="button"
                className="reset-button"
                onClick={handleReset}
              >
                Clear Filters
              </button>
            </div>
          </form>
        </section>

        <section className="results-section" aria-labelledby="results-heading">
          <div className="results-heading">
            <div>
              <h2 id="results-heading">Available Study Groups</h2>
              <p>Browse study groups stored in CampuStudy.</p>
            </div>
            <span className="results-count" role="status" aria-live="polite">
              {matchingGroups.length}{" "}
              {matchingGroups.length === 1 ? "group" : "groups"} found
            </span>
          </div>

          {loading ? (
            <div className="empty-results">
              <p>Loading study groups...</p>
            </div>
          ) : apiError ? (
            <div className="empty-results" role="alert">
              <h3>Unable to load study groups</h3>
              <p>{apiError}</p>
            </div>
          ) : matchingGroups.length === 0 ? (
            <div className="empty-results">
              <h3>No matching groups found</h3>
              <p>
                Try changing your search filters or clearing them to
                see more available study groups.
              </p>
              <button
                type="button"
                className="search-button"
                onClick={handleReset}
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="groups-grid">
              {matchingGroups.map((group) => (
                <article className="group-card" key={group.id}>
                  <div className="group-card-top">
                    <span className="course-tag">{group.course}</span>
                  </div>

                  <h3>{group.subject}</h3>

                  <div className="group-details">
                    <p>
                      <strong>When:</strong> {group.day},{" "}
                      {group.time}
                    </p>
                    <p>
                      <strong>Where:</strong> {group.location}
                    </p>
                    <p>
                      <strong>Maximum size:</strong> {group.maxSize} students
                    </p>
                    <p>
                      <strong>Level:</strong> {group.expertise}
                    </p>
                    <p>
                      <strong>Style:</strong> {group.preference}
                    </p>
                  </div>

                  {/* US10: opens this group's details page. */}
                  <div className="search-actions">
                    <button
                      type="button"
                      className="search-button"
                      onClick={() => setSelectedGroup(group)}
                    >
                      View details
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <footer className="campus-footer">
          CampuStudy · University of Pittsburgh · Study Group Finder
        </footer>
      </div>
    </main>
  );
}

export default App;
