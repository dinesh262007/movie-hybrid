document.addEventListener('DOMContentLoaded', () => {
    const wContent = document.getElementById('w_content');
    const wContentVal = document.getElementById('w_content_val');
    const topN = document.getElementById('top_n');
    const topNVal = document.getElementById('top_n_val');
    const minScore = document.getElementById('min_score');
    const minScoreVal = document.getElementById('min_score_val');

    if (wContent && wContentVal) {
        wContent.addEventListener('input', (e) => {
            wContentVal.textContent = parseFloat(e.target.value).toFixed(2);
        });
    }

    if (topN && topNVal) {
        topN.addEventListener('input', (e) => {
            topNVal.textContent = e.target.value;
        });
    }

    if (minScore && minScoreVal) {
        minScore.addEventListener('input', (e) => {
            minScoreVal.textContent = parseFloat(e.target.value).toFixed(2);
        });
    }
});
