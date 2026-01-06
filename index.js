const form = document.getElementById('searchForm');
const input = document.getElementById('searchInput');
const resultsDiv = document.getElementById('results');
const savedWordsList = document.getElementById('savedWordsList');

// Load saved words on page load
document.addEventListener('DOMContentLoaded', () => {
    displaySavedWords();
});

// Event listener for search
form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const word = input.value.trim();
    if (!word) return;
    resultsDiv.innerHTML = `<p>Searching for "${word}"...</p>`;

    try {
        const response = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${word}`);
        if (!response.ok) throw new Error('Word not found');
        const data = await response.json();
        displayWord(data[0]);
    } catch (error) {
        resultsDiv.innerHTML = `<p style="color:red;">${error.message}</p>`;
    }
});

// Display word details
function displayWord(wordData) {
    const wordHTML = `
        <h2>${wordData.word}</h2>
        ${wordData.phonetics[0]?.text ? `<p>Pronunciation: ${wordData.phonetics[0].text}</p>` : ''}
        ${wordData.meanings.map(meaning => `
            <div>
                <h3>Part of Speech: ${meaning.partOfSpeech}</h3>
                <ul>
                    ${meaning.definitions.map(def => `<li>${def.definition} ${def.example ? `<em>(${def.example})</em>` : ''}</li>`).join('')}
                </ul>
            </div>
        `).join('')}
        ${wordData.meanings.flatMap(meaning => meaning.definitions.flatMap(def => def.synonyms || [])).length 
            ? `<p>Synonyms: ${[...new Set(wordData.meanings.flatMap(meaning => meaning.definitions.flatMap(def => def.synonyms || [])))].join(', ')}</p>` 
            : ''}
        <button id="saveButton">Save Word</button>
    `;
    resultsDiv.innerHTML = wordHTML;

    // Highlight if already saved
    const savedWords = JSON.parse(localStorage.getItem('savedWords') || '[]');
    if (savedWords.includes(wordData.word)) {
        resultsDiv.classList.add('word-highlight');
    } else {
        resultsDiv.classList.remove('word-highlight');
    }

    // Add event listener to save button
    document.getElementById('saveButton').addEventListener('click', () => saveWord(wordData.word));
}

// Save word to localStorage
function saveWord(word) {
    let savedWords = JSON.parse(localStorage.getItem('savedWords') || '[]');
    if (!savedWords.includes(word)) {
        savedWords.push(word);
        localStorage.setItem('savedWords', JSON.stringify(savedWords));
        alert(`"${word}" saved!`);
        displaySavedWords();
        resultsDiv.classList.add('word-highlight');
    } else {
        alert(`"${word}" is already saved!`);
    }
}

// Display saved words list
function displaySavedWords() {
    const savedWords = JSON.parse(localStorage.getItem('savedWords') || '[]');
    if (savedWords.length === 0) {
        savedWordsList.innerHTML = '<li>No saved words yet.</li>';
        return;
    }
    savedWordsList.innerHTML = savedWords.map(word => `<li>${word}</li>`).join('');
}
