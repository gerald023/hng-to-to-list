const COLLAPSE_THRESHOLD = 120;
  let state = {
    title: "Build a Testable Todo Item Card",
    description:
      "Build a clean, modern Todo / Task Card component (or a small page containing one card). It should be responsive in both mobile and desktop views. Build your Todo Card into a more interactive, stateful, and slightly more “app-like” component. You are still building a single Todo Card, not a full app Must show date / deadline.",
    priority: "High",
    status: "In Progress",
    dueDate: new Date("2026-05-01T18:00:00Z"),
    expanded: false,
  };
  let snapshot = null;
  let timerHandle = null;

  const PRIORITY_CLASSES = { High: "b-high", Medium: "b-medium", Low: "b-low" };
  const PRIORITY_DOT_COLORS = {
    High: "#D85A30",
    Medium: "#BA7517",
    Low: "#639922",
  };
  const PRIORITY_ACCENT = {
    High: "pri-high",
    Medium: "pri-medium",
    Low: "pri-low",
  };
  const STATUS_CLASSES = {
    Pending: "b-pending",
    "In Progress": "b-inprogress",
    Done: "b-done",
  };

  function formatDate(d) {
    return d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }
  function toDateInputVal(d) {
    return d.toISOString().slice(0, 10);
  }

  function calcTime(due) {
    const diff = due - Date.now();
    const abs = Math.abs(diff);
    const mins = Math.floor(abs / 60000);
    const hrs = Math.floor(abs / 3600000);
    const days = Math.floor(abs / 86400000);
    if (diff < 0) {
      if (mins < 60)
        return {
          text: `Overdue by ${mins} min${mins !== 1 ? "s" : ""}`,
          cls: "tr-overdue",
          overdue: true,
        };
      if (hrs < 24)
        return {
          text: `Overdue by ${hrs} hr${hrs !== 1 ? "s" : ""}`,
          cls: "tr-overdue",
          overdue: true,
        };
      return {
        text: `Overdue by ${days} day${days !== 1 ? "s" : ""}`,
        cls: "tr-overdue",
        overdue: true,
      };
    }
    if (mins < 1) return { text: "Due now!", cls: "tr-soon", overdue: false };
    if (hrs < 2)
      return {
        text: `Due in ${mins} min${mins !== 1 ? "s" : ""}`,
        cls: "tr-soon",
        overdue: false,
      };
    if (days < 1)
      return {
        text: `Due in ${hrs} hr${hrs !== 1 ? "s" : ""}`,
        cls: "tr-soon",
        overdue: false,
      };
    if (days === 1)
      return { text: "Due tomorrow", cls: "tr-ok", overdue: false };
    return { text: `Due in ${days} days`, cls: "tr-ok", overdue: false };
  }

  function render() {
    const s = state;
    const card = document.getElementById("todo-card");

    // priority accent border
    card.className = "";
    card.className = PRIORITY_ACCENT[s.priority];

    // title
    const titleEl = document.getElementById("todo-title");
    titleEl.textContent = s.title;
    titleEl.className = s.status === "Done" ? "done" : "";

    // priority badge + dot
    const pb = document.getElementById("priority-badge");
    pb.textContent = s.priority;
    pb.className = "badge " + PRIORITY_CLASSES[s.priority];
    // add dot inside badge
    pb.innerHTML = `<span class="pri-dot" style="background:${PRIORITY_DOT_COLORS[s.priority]}"></span>${s.priority}`;

    // priority indicator standalone dot
    const pi = document.getElementById("priority-indicator");
    pi.style.background = PRIORITY_DOT_COLORS[s.priority];

    // status badge
    const sb = document.getElementById("status-badge");
    sb.textContent = s.status;
    sb.className = "badge " + STATUS_CLASSES[s.status];

    // status control sync
    document.getElementById("status-control").value = s.status;

    // checkbox sync
    document.getElementById("todo-toggle").checked = s.status === "Done";

    // description
    const desc = document.getElementById("description-text");
    const expandBtn = document.getElementById("expand-toggle");
    const isLong = s.description.length > COLLAPSE_THRESHOLD;
    if (isLong) {
      desc.className = s.expanded
        ? "description"
        : "description desc-collapsed";
      desc.textContent = s.description;
      expandBtn.style.display = "block";
      expandBtn.textContent = s.expanded ? "Show less" : "Show more";
      expandBtn.setAttribute("aria-expanded", s.expanded ? "true" : "false");
    } else {
      desc.className = "description";
      desc.textContent = s.description;
      expandBtn.style.display = "none";
    }

    // due date
    const dueEl = document.getElementById("due-date-display");
    dueEl.textContent = "Due " + formatDate(s.dueDate);
    dueEl.setAttribute("datetime", s.dueDate.toISOString());

    // time remaining
    const trEl = document.getElementById("time-remaining");
    const ovEl = document.getElementById("overdue-indicator");
    if (s.status === "Done") {
      trEl.textContent = "Completed";
      trEl.className = "tr-badge b-done";
      ovEl.classList.add("hidden");
      stopTimer();
    } else {
      const { text, cls, overdue } = calcTime(s.dueDate);
      trEl.textContent = text;
      trEl.className = "tr-badge " + cls;
      trEl.setAttribute("aria-label", "Time remaining: " + text);
      if (overdue) {
        ovEl.classList.remove("hidden");
      } else {
        ovEl.classList.add("hidden");
      }
      startTimer();
    }
  }

  function startTimer() {
    if (timerHandle) return;
    timerHandle = setInterval(() => {
      if (state.status !== "Done") render();
    }, 60000);
  }
  function stopTimer() {
    if (timerHandle) {
      clearInterval(timerHandle);
      timerHandle = null;
    }
  }

  function toggleExpand() {
    state.expanded = !state.expanded;
    render();
  }

  function onCheckbox(cb) {
    if (cb.checked) {
      state.status = "Done";
    } else {
      state.status = "Pending";
    }
    render();
  }

  function onStatusChange(val) {
    state.status = val;
    render();
  }

  function openEdit() {
    snapshot = Object.assign({}, state, { dueDate: new Date(state.dueDate) });
    document.getElementById("edit-title").value = state.title;
    document.getElementById("edit-description").value = state.description;
    document.getElementById("edit-priority").value = state.priority;
    document.getElementById("edit-due-date").value = toDateInputVal(
      state.dueDate,
    );
    document.getElementById("edit-form").classList.add("active");
    document.getElementById("edit-title").focus();
  }

  function cancelEdit() {
    state = snapshot;
    document.getElementById("edit-form").classList.remove("active");
    document.getElementById("edit-btn").focus();
    render();
  }

  function saveEdit() {
    const titleVal = document.getElementById("edit-title").value.trim();
    const descVal = document.getElementById("edit-description").value.trim();
    const priVal = document.getElementById("edit-priority").value;
    const dateVal = document.getElementById("edit-due-date").value;
    if (!titleVal) {
      document.getElementById("edit-title").focus();
      return;
    }
    state.title = titleVal;
    state.description = descVal;
    state.priority = priVal;
    if (dateVal) state.dueDate = new Date(dateVal + "T18:00:00Z");
    document.getElementById("edit-form").classList.remove("active");
    document.getElementById("edit-btn").focus();
    render();
  }

  render();
