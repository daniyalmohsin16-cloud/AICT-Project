const students = [
  {
    roll: "101",
    name: "Ayesha Khan",
    className: "10th - A",
    marks: { Mathematics: 92, Physics: 88, Chemistry: 85, English: 90, Computer: 95 }
  },
  {
    roll: "102",
    name: "Bilal Ahmed",
    className: "10th - A",
    marks: { Mathematics: 74, Physics: 68, Chemistry: 72, English: 80, Computer: 84 }
  },
  {
    roll: "103",
    name: "Sara Tariq",
    className: "10th - B",
    marks: { Mathematics: 55, Physics: 60, Chemistry: 58, English: 65, Computer: 70 }
  },
  {
    roll: "104",
    name: "Usman Ali",
    className: "10th - B",
    marks: { Mathematics: 32, Physics: 40, Chemistry: 35, English: 48, Computer: 45 }
  }
];

function getGrade(percent) {
  const num = Number(percent);
  if (num >= 90) return "A+";
  if (num >= 80) return "A";
  if (num >= 70) return "B";
  if (num >= 60) return "C";
  if (num >= 50) return "D";
  return "F";
}

function evaluateStudent(student) {
  const entries = Object.entries(student.marks);
  const maxPerSubject = 100;
  const totalMax = entries.length * maxPerSubject;
  const totalObtained = entries.reduce((sum, [, score]) => sum + score, 0);
  const percentage = ((totalObtained / totalMax) * 100).toFixed(2);
  const overallGrade = getGrade(percentage);
  const isPass = Number(percentage) >= 50 && entries.every(([, score]) => score >= 33);

  return { entries, maxPerSubject, totalMax, totalObtained, percentage, overallGrade, isPass };
}

function printResult() {
  window.print();
}

function handleSearch(event) {
  if (event) event.preventDefault();
  const rollInput = document.getElementById("rollInput");
  if (rollInput) {
    loadStudentResult(rollInput.value);
  }
}

function loadStudentResult(query) {
  const cleanQuery = String(query || "").trim().toLowerCase();
  const errorMsg = document.getElementById("errorMsg");
  const resultSheet = document.getElementById("resultSheet");

  if (!cleanQuery) {
    if (errorMsg) errorMsg.textContent = "Please enter a Roll Number or Student Name.";
    if (resultSheet) resultSheet.style.display = "none";
    return;
  }

  const student = students.find(
    (s) => s.roll.toLowerCase() === cleanQuery || s.name.toLowerCase().includes(cleanQuery)
  );

  if (!student) {
    if (errorMsg) errorMsg.textContent = "No student found for Roll No / Name: " + query;
    if (resultSheet) resultSheet.style.display = "none";
    return;
  }

  if (errorMsg) errorMsg.textContent = "";
  if (resultSheet) resultSheet.style.display = "block";

  document.getElementById("resName").textContent = student.name;
  document.getElementById("resRoll").textContent = student.roll;
  document.getElementById("resClass").textContent = student.className;

  const summary = evaluateStudent(student);
  const tbody = document.getElementById("marksTableBody");
  tbody.innerHTML = "";

  summary.entries.forEach(([subject, score]) => {
    const subPass = score >= 33;
    const tr = document.createElement("tr");

    const tdSub = document.createElement("td");
    tdSub.textContent = subject;

    const tdMax = document.createElement("td");
    tdMax.textContent = summary.maxPerSubject;

    const tdScore = document.createElement("td");
    tdScore.textContent = score;

    const tdGrade = document.createElement("td");
    tdGrade.textContent = getGrade(score);

    const tdStatus = document.createElement("td");
    const badge = document.createElement("span");
    badge.className = subPass ? "badge pass" : "badge fail";
    badge.textContent = subPass ? "Pass" : "Fail";
    tdStatus.appendChild(badge);

    tr.append(tdSub, tdMax, tdScore, tdGrade, tdStatus);
    tbody.appendChild(tr);
  });

  document.getElementById("totalMax").textContent = summary.totalMax;
  document.getElementById("totalObtained").textContent = summary.totalObtained;
  document.getElementById("overallGrade").textContent = summary.overallGrade;
  document.getElementById("overallStatusCell").textContent = summary.isPass ? "Cleared" : "Detained";
  document.getElementById("resPercentage").textContent = `${summary.percentage}%`;
  document.getElementById("resRemarks").textContent = summary.isPass
    ? "Promoted to Next Class"
    : "Needs Improvement";

  const statusBadge = document.getElementById("resStatus");
  statusBadge.textContent = summary.isPass ? "PASS" : "FAIL";
  statusBadge.className = summary.isPass ? "badge pass" : "badge fail";
}

function loadAllStudents(searchFilter = "", statusFilter = "ALL") {
  const tableBody = document.getElementById("allStudentsBody");
  if (!tableBody) return;

  tableBody.innerHTML = "";
  const term = searchFilter.trim().toLowerCase();

  const filtered = students.filter((student) => {
    const summary = evaluateStudent(student);
    const matchesText =
      !term ||
      student.roll.toLowerCase().includes(term) ||
      student.name.toLowerCase().includes(term) ||
      student.className.toLowerCase().includes(term);
    const matchesStatus =
      statusFilter === "ALL" ||
      (statusFilter === "PASS" && summary.isPass) ||
      (statusFilter === "FAIL" && !summary.isPass);
    return matchesText && matchesStatus;
  });

  if (filtered.length === 0) {
    const emptyRow = document.createElement("tr");
    const emptyCell = document.createElement("td");
    emptyCell.colSpan = 8;
    emptyCell.style.textAlign = "center";
    emptyCell.textContent = "No matching student records found.";
    emptyRow.appendChild(emptyCell);
    tableBody.appendChild(emptyRow);
    return;
  }

  filtered.forEach((student) => {
    const summary = evaluateStudent(student);
    const tr = document.createElement("tr");

    [
      student.roll,
      student.name,
      student.className,
      `${summary.totalObtained} / ${summary.totalMax}`,
      `${summary.percentage}%`,
      summary.overallGrade
    ].forEach((text) => {
      const td = document.createElement("td");
      td.textContent = text;
      tr.appendChild(td);
    });

    const tdStatus = document.createElement("td");
    const badge = document.createElement("span");
    badge.className = summary.isPass ? "badge pass" : "badge fail";
    badge.textContent = summary.isPass ? "PASS" : "FAIL";
    tdStatus.appendChild(badge);
    tr.appendChild(tdStatus);

    const tdAction = document.createElement("td");
    tdAction.className = "no-print";
    const link = document.createElement("a");
    link.href = `result.html?roll=${encodeURIComponent(student.roll)}`;
    link.className = "btn btn-sm";
    link.textContent = "View Sheet";
    tdAction.appendChild(link);
    tr.appendChild(tdAction);

    tableBody.appendChild(tr);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  const searchForm = document.getElementById("searchForm");
  if (searchForm) {
    const urlParams = new URLSearchParams(window.location.search);
    const initialRoll = urlParams.get("roll") || "101";
    const rollInput = document.getElementById("rollInput");
    rollInput.value = initialRoll;
    loadStudentResult(initialRoll);
  }

  const allStudentsBody = document.getElementById("allStudentsBody");
  if (allStudentsBody) {
    const filterInput = document.getElementById("filterInput");
    const statusFilter = document.getElementById("statusFilter");

    const applyFilters = () => {
      loadAllStudents(filterInput.value, statusFilter.value);
    };

    filterInput.addEventListener("input", applyFilters);
    statusFilter.addEventListener("change", applyFilters);
    applyFilters();
  }
});