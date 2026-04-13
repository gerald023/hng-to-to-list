const DUE = new Date("2026-04-16T18:00:00Z");
const dueTime = document.getElementById('due-time')
let newTime = DUE
dueTime.textContent = newTime.toDateString()
  function calcRemaining() {
    const diff = DUE - Date.now();
    const abs = Math.abs(diff);
    const mins = Math.floor(abs / 60000);
    const hrs = Math.floor(abs / 3600000);
    const days = Math.floor(abs / 86400000);
    if (diff < 0) {
      if (mins < 60)
        return {
          text: `Overdue by ${mins} min${mins !== 1 ? "s" : ""}`,
          cls: "tr-overdue",
        };
      if (hrs < 24)
        return {
          text: `Overdue by ${hrs} hr${hrs !== 1 ? "s" : ""}`,
          cls: "tr-overdue",
        };
      return {
        text: `Overdue by ${days} day${days !== 1 ? "s" : ""}`,
        cls: "tr-overdue",
      };
    }
    if (mins < 1) return { text: "Due now!", cls: "tr-soon" };
    if (hrs < 2)
      return {
        text: `Due in ${mins} min${mins !== 1 ? "s" : ""}`,
        cls: "tr-soon",
      };
    if (days < 1)
      return {
        text: `Due in ${hrs} hr${hrs !== 1 ? "s" : ""}`,
        cls: "tr-soon",
      };
    if (days === 1) return { text: "Due tomorrow", cls: "tr-ok" };
    
    return { text: `Due in ${days} days`, cls: "tr-ok" };
   
  }

  const remTime = document.getElementById("time-remaining");
  const { text, cls } = calcRemaining();
  function updateTime() {
    remTime.textContent = text;
    remTime.className = "time-remaining " + cls;
    remTime.setAttribute("aria-label", "Time remaining: " + text);
  }

  function toggleDone(cb) {
    const title = document.getElementById("todo-title");
    const status = document.getElementById("status-badge");
    if (cb.checked) {
      title.classList.add("done");
      remTime.textContent = 'Done';
      remTime.className = 'time-remaining' + ' tr-ok'
      status.textContent = "Done";
      status.className = "status-badge status-done";
      status.setAttribute("aria-label", "Status: Done");
    } else {
      title.classList.remove("done");
      remTime.textContent = text;
      remTime.className = "time-remaining " + cls;
      status.textContent = "In Progress";
      status.className = "status-badge status-in-progress";
      status.setAttribute("aria-label", "Status: In Progress");
    }
  }

  updateTime();
  setInterval(updateTime, 60000);