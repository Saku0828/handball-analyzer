const teams = {
  A: { shots: 0, goals: 0, xg: 0, records: [] },
  B: { shots: 0, goals: 0, xg: 0, records: [] }
};

// Chart.js 初期化
const ctx = document.getElementById("chart");
const chart = new Chart(ctx, {
  type: "bar",
  data: {
    labels: ["シュート決定率（%）", "ゴール期待値（xG）"],
    datasets: [
      { label: "Aチーム", data: [0, 0], backgroundColor: "rgba(0, 120, 212, 0.7)" },
      { label: "Bチーム", data: [0, 0], backgroundColor: "rgba(255, 99, 132, 0.7)" }
    ]
  },
  options: { responsive: true, scales: { y: { beginAtZero: true } } }
});

// 条件ごとの確率設定
function getShotProbability(position, fast, course, passive) {
  let base = 0.3;
  if (position === "pivot") base += 0.2;
  if (position === "wing") base += 0.1;
  if (position === "back") base += 0.0;
  if (position === "7m") base += 0.3;
  if (fast === "yes") base += 0.15;
  if (course === "pull") base += 0.05;
  if (course === "flow") base += 0.0;
  if (course === "center") base += 0.1;
  if (passive === "yes") base -= 0.1;
  return Math.max(0.05, Math.min(base, 0.95));
}

// シュートを追加
function addShot(teamId) {
  const result = document.getElementById(`result${teamId}`).value;
  const position = document.getElementById(`position${teamId}`).value;
  const fast = document.getElementById(`fast${teamId}`).value;
  const course = document.getElementById(`course${teamId}`).value;
  const passive = document.getElementById(`passive${teamId}`).value;

  const prob = getShotProbability(position, fast, course, passive);
  const team = teams[teamId];

  team.shots++;
  team.xg += prob;
  if (result === "goal") team.goals++;

  // シュート履歴追加
  team.records.push({
    結果: result === "goal" ? "ゴール" : "失敗",
    位置: position,
    速攻: fast === "yes" ? "あり" : "なし",
    コース: course,
    パッシブ: passive === "yes" ? "あり" : "なし",
    期待値: prob.toFixed(2)
  });

  updateDisplay(teamId);
  updateChart();
}

// 表示更新
function updateDisplay(teamId) {
  const t = teams[teamId];
  const rate = t.shots > 0 ? ((t.goals / t.shots) * 100).toFixed(1) : 0;
  document.getElementById(`shots${teamId}`).textContent = t.shots;
  document.getElementById(`goals${teamId}`).textContent = t.goals;
  document.getElementById(`rate${teamId}`).textContent = `${rate}%`;
  document.getElementById(`xg${teamId}`).textContent = t.xg.toFixed(2);
}

// グラフ更新
function updateChart() {
  const rateA = teams.A.shots > 0 ? (teams.A.goals / teams.A.shots) * 100 : 0;
  const rateB = teams.B.shots > 0 ? (teams.B.goals / teams.B.shots) * 100 : 0;
  chart.data.datasets[0].data = [rateA, teams.A.xg];
  chart.data.datasets[1].data = [rateB, teams.B.xg];
  chart.update();
}

// CSV出力
function saveMatchData() {
  const matchName = document.getElementById("matchName").value.trim() || "試合データ";
  let csv = "チーム,結果,位置,速攻,コース,パッシブ,期待値\n";

  ["A", "B"].forEach(teamId => {
    const label = teamId === "A" ? "Aチーム" : "Bチーム";
    teams[teamId].records.forEach(r => {
      csv += `${label},${r.結果},${r.位置},${r.速攻},${r.コース},${r.パッシブ},${r.期待値}\n`;
    });
  });

  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `${matchName}.csv`;
  link.click();
}
