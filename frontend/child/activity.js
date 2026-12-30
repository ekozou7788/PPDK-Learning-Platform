const pageStatus = document.getElementById('pageStatus');
const retryButton = document.getElementById('retryButton');

const activityContent =
    document.getElementById('activityContent');

const activityTitle =
    document.getElementById('activityTitle');

const progressLabel =
    document.getElementById('progressLabel');

const progressBar =
    document.getElementById('progressBar');

const questionText =
    document.getElementById('questionText');

const questionVisual =
    document.getElementById('questionVisual');

const answerOptions =
    document.getElementById('answerOptions');

const feedback =
    document.getElementById('feedback');

const listenButton =
    document.getElementById('listenButton');

const audioStatus =
    document.getElementById('audioStatus');

const readFeedback =
    document.getElementById('readFeedback');

const nextButton =
    document.getElementById('nextButton');

const completionContent =
    document.getElementById('completionContent');

const finalScore =
    document.getElementById('finalScore');

const restartButton =
    document.getElementById('restartButton');

let activity = null;
let currentIndex = 0;
let correctAnswers = 0;
let answers = [];
let attemptToken = null;
let checkingAnswer = false;
let answered = false;

// Optional performance monitor
const performanceToggle =
    document.getElementById('performanceToggle');

const performancePanel =
    document.getElementById('performancePanel');

const performanceFields = {
    visual: document.getElementById('visualResponseTime'),
    answer: document.getElementById('answerFeedbackTime'),
    audio: document.getElementById('audioFeedbackTime')
};

const performanceMonitorAvailable = Boolean(
    performanceToggle &&
    performancePanel &&
    Object.values(performanceFields).every(Boolean)
);

let activePerformanceRun = null;

// Reset performance measurements
function resetPerformanceMonitor() {
    if (activePerformanceRun) {
        clearTimeout(activePerformanceRun.audioTimer);
    }

    activePerformanceRun = null;

    if (!performanceMonitorAvailable) {
        return;
    }

    for (const field of Object.values(performanceFields)) {
        field.textContent = '—';

        field.classList.remove(
            'performance-pass',
            'performance-fail'
        );
    }
}

// Update a performance measurement
function updatePerformanceField(
    run,
    key,
    value,
    elapsed = null
) {

    if (
        !performanceMonitorAvailable ||
        !run ||
        run !== activePerformanceRun
    ) {
        return;
    }

    const field = performanceFields[key];

    field.textContent = value;

    field.classList.remove(
        'performance-pass',
        'performance-fail'
    );

    if (elapsed !== null) {
        field.classList.add(
            elapsed < 100
                ? 'performance-pass'
                : 'performance-fail'
        );
    }
}

// Start measuring an answer interaction
function beginPerformanceMeasurement() {
    const startedAt = performance.now();

    resetPerformanceMonitor();

    if (
        !performanceMonitorAvailable ||
        !performanceToggle.checked
    ) {
        return null;
    }

    const run = {
        startedAt,
        audioTimer: null,
        audioStarted: false
    };

    activePerformanceRun = run;

    updatePerformanceField(
        run,
        'visual',
        'Measuring...'
    );

    updatePerformanceField(
        run,
        'answer',
        'Measuring...'
    );

    updatePerformanceField(
        run,
        'audio',
        'Waiting...'
    );

    return run;
}

// Record elapsed time
function recordPerformanceTime(run, key) {
    if (!run || run !== activePerformanceRun) {
        return;
    }

    if (document.visibilityState !== 'visible') {
        updatePerformanceField(
            run,
            key,
            'Not measured (hidden)'
        );

        return;
    }

    const elapsed =
        performance.now() - run.startedAt;

    updatePerformanceField(
        run,
        key,
        `${elapsed.toFixed(2)} ms`,
        elapsed
    );
}

// Estimate visual feedback presentation time
// This measures a browser rendering opportunity.
function measureVisualFeedback(run, key) {
    if (!run) {
        return;
    }

    if (document.visibilityState !== 'visible') {
        updatePerformanceField(
            run,
            key,
            'Not measured (hidden)'
        );

        return;
    }

    window.requestAnimationFrame(() => {
        if (run !== activePerformanceRun) {
            return;
        }

        window.requestAnimationFrame(() => {
            recordPerformanceTime(run, key);
        });
    });
}

// Record the speech synthesis start event
function markAudioStarted(run) {
    if (!run || run !== activePerformanceRun) {
        return;
    }

    run.audioStarted = true;

    clearTimeout(run.audioTimer);

    recordPerformanceTime(run, 'audio');
}

// Handle unavailable or unsuccessful audio
function markAudioUnavailable(run, message) {
    if (!run || run !== activePerformanceRun) {
        return;
    }

    clearTimeout(run.audioTimer);

    if (!run.audioStarted) {
        updatePerformanceField(
            run,
            'audio',
            message
        );
    }
}

// Register performance monitor toggle
if (performanceMonitorAvailable) {
    performancePanel.hidden =
        !performanceToggle.checked;

    performanceToggle.addEventListener(
        'change',
        () => {
            resetPerformanceMonitor();

            performancePanel.hidden =
                !performanceToggle.checked;
        }
    );
}

// Simple symbols for cognitive activities
const visualSymbols = {
    circle: '●',
    square: '■',
    triangle: '▲',
    apple: '🍎',
    banana: '🍌',
    car: '🚗'
};

const colourNames = ['red', 'blue', 'green'];

// Display a page error
function showPageError(message) {
    pageStatus.textContent = message;
    pageStatus.classList.add('error');
    pageStatus.hidden = false;
    retryButton.hidden = false;
}

// Check whether speech is available
const speechAvailable =
    'speechSynthesis' in window &&
    'SpeechSynthesisUtterance' in window;

if (!speechAvailable) {
    listenButton.disabled = true;
    readFeedback.disabled = true;

    audioStatus.textContent =
        'Audio is unavailable on this device.';
}

// Initialise available voices when the page loads
if (speechAvailable) {
    window.speechSynthesis.getVoices();
}

// Read text aloud
// Select a suitable English voice across different browsers
function selectEnglishVoice() {
    const voices = window.speechSynthesis.getVoices();

    const englishVoices = voices.filter(voice =>
        voice.lang.toLowerCase().startsWith('en')
    );

    const preferredVoices = [
        'Samantha',
        'Daniel',
        'Karen',
        'Microsoft Zira',
        'Microsoft David',
        'Microsoft Aria',
        'Microsoft Jenny',
        'Google UK English Female',
        'Google US English'
    ];

    // Prioritise local speech synthesis for lower latency
    for (const localOnly of [true, false]) {
        for (const name of preferredVoices) {
            const voice = englishVoices.find(item =>
                (!localOnly || item.localService === true) &&
                item.name.toLowerCase().startsWith(
                    name.toLowerCase()
                )
            );

            if (voice) {
                return voice;
            }
        }
    }

    return null;
}

// Wait for the browser to load available voices
function waitForEnglishVoice() {
    const voice = selectEnglishVoice();

    if (voice) {
        return Promise.resolve(voice);
    }

    return new Promise(resolve => {
        const synthesis = window.speechSynthesis;

        function finish(selectedVoice) {
            clearTimeout(timer);

            synthesis.removeEventListener(
                'voiceschanged',
                checkVoices
            );

            resolve(selectedVoice);
        }

        function checkVoices() {
            const selectedVoice = selectEnglishVoice();

            if (selectedVoice) {
                finish(selectedVoice);
            }
        }

        const timer = setTimeout(() => {
            finish(selectEnglishVoice());
        }, 1500);

        synthesis.addEventListener(
            'voiceschanged',
            checkVoices
        );

        checkVoices();
    });
}

// Convert visual symbols into spoken English
function normalizeSpeechText(text) {
    return String(text)
        .replace(/\+/g, ' plus ')
        .replace(/[−–-]/g, ' minus ')
        .replace(/=/g, ' equals ')
        .replace(/×/g, ' times ')
        .replace(/÷/g, ' divided by ')
        .replace(/[●○]/g, ' circle ')
        .replace(/[■□]/g, ' square ')
        .replace(/[▲△]/g, ' triangle ')
        .replace(/🔴/g, ' red circle ')
        .replace(/🔵/g, ' blue circle ')
        .replace(/🟡/g, ' yellow circle ')
        .replace(/🍎/g, ' apple ')
        .replace(/\s+/g, ' ')
        .trim();
}

// Cancel speech and invalidate any pending voice request
let speechRequestId = 0;

function stopSpeech() {
    speechRequestId++;

    if (speechAvailable) {
        window.speechSynthesis.cancel();
    }
}

// Play question text and audio feedback
async function speakText(text, performanceRun = null) {
    if (!speechAvailable || !text) {
        markAudioUnavailable(performanceRun, 'Audio unavailable');
        return;
    }

    try {
        stopSpeech();

        const requestId = speechRequestId;

        const preferredVoice =
            selectEnglishVoice() || await waitForEnglishVoice();

        if (requestId !== speechRequestId) {
            markAudioUnavailable(performanceRun, 'Audio canceled');
            return;
        }

        if (!preferredVoice) {
            audioStatus.textContent =
                'English audio is unavailable. Please try again.';

            markAudioUnavailable(performanceRun, 'Audio unavailable');
            return;
        }

        const speech = new SpeechSynthesisUtterance(
            normalizeSpeechText(text)
        );

        speech.voice = preferredVoice;
        speech.lang = preferredVoice.lang;
        speech.rate = 0.85;
        speech.pitch = 1;
        speech.volume = 0.65;

        speech.onstart = () => {
            if (requestId !== speechRequestId) return;

            markAudioStarted(performanceRun);
            audioStatus.textContent = 'Playing audio...';
        };

        speech.onend = () => {
            if (requestId === speechRequestId) {
                audioStatus.textContent = '';
            }
        };

        speech.onerror = event => {
            markAudioUnavailable(performanceRun, 'Audio start failed');

            if (
                requestId === speechRequestId &&
                event.error !== 'canceled' &&
                event.error !== 'interrupted'
            ) {
                audioStatus.textContent =
                    'Unable to play audio. You can read the question.';
            }
        };

        window.speechSynthesis.speak(speech);

    } catch (error) {
        markAudioUnavailable(performanceRun, 'Audio start failed');

        audioStatus.textContent =
            'Unable to play audio. You can read the question.';
    }
}

// Create a coloured tile
function createColourTile(colour) {
    const tile = document.createElement('span');

    tile.className =
        `color-tile color-${colour}`;

    tile.setAttribute('aria-hidden', 'true');

    return tile;
}

// Create a mathematical illustration
function createNumberGroup(number) {
    const group = document.createElement('div');

    group.className = 'visual-group';

    for (let i = 0; i < number; i++) {
        const apple =
            document.createElement('span');

        apple.textContent = '🍎';

        group.appendChild(apple);
    }

    return group;
}

// Create supplementary visual content
function renderQuestionVisual(question) {
    questionVisual.replaceChildren();
    questionVisual.hidden = true;

    if (question.image_url) {
        const image =
            document.createElement('img');

        image.src = question.image_url;
        image.alt = '';
        image.className = 'question-image';

        questionVisual.appendChild(image);
        questionVisual.hidden = false;

        return;
    }

    const text = question.question_text;

    // Generate visual groups for arithmetic
    if (activity.category === 'numeracy') {
        const match = text.match(
            /(\d+)\s*([+\-−])\s*(\d+)/
        );

        if (match) {
            const firstNumber =
                Number(match[1]);

            const operator = match[2];

            const secondNumber =
                Number(match[3]);

            if (
                firstNumber <= 10 &&
                secondNumber <= 10
            ) {
                const sign =
                    document.createElement('span');

                sign.className = 'visual-sign';

                sign.textContent =
                    operator === '+' ? '+' : '−';

                questionVisual.append(
                    createNumberGroup(firstNumber),
                    sign,
                    createNumberGroup(secondNumber)
                );

                questionVisual.hidden = false;
            }
        }
    }

    // Display colours and shapes
    if (activity.category === 'cognitive') {
        const items = text.match(
            /\b(red|blue|green|circle|square|triangle|apple|banana|car)\b/gi
        );

        if (items && items.length >= 2) {
            items.forEach(value => {
                const item = value.toLowerCase();

                const wrapper =
                    document.createElement('div');

                wrapper.className = 'pattern-item';

                if (colourNames.includes(item)) {
                    wrapper.appendChild(
                        createColourTile(item)
                    );
                } else if (visualSymbols[item]) {
                    const symbol =
                        document.createElement('span');

                    symbol.textContent =
                        visualSymbols[item];

                    wrapper.appendChild(symbol);
                }

                const label =
                    document.createElement('span');

                label.className = 'visual-label';
                label.textContent = item;

                wrapper.appendChild(label);

                questionVisual.appendChild(wrapper);
            });

            questionVisual.hidden = false;
        }
    }
}

// Create visual support for answer options
function addOptionVisual(button, option) {
    if (option.image_url) {
        const image =
            document.createElement('img');

        image.src = option.image_url;
        image.alt = '';
        image.className = 'option-image';

        button.appendChild(image);

        return;
    }

    const text = String(option.option_text)
        .trim()
        .toLowerCase();

    if (colourNames.includes(text)) {
        button.appendChild(
            createColourTile(text)
        );
    } else if (visualSymbols[text]) {
        const symbol =
            document.createElement('span');

        symbol.className = 'option-symbol';

        symbol.textContent =
            visualSymbols[text];

        symbol.setAttribute(
            'aria-hidden',
            'true'
        );

        button.appendChild(symbol);
    }
}

// Display the current question
function renderQuestion() {
    resetPerformanceMonitor();

    const question =
        activity.questions[currentIndex];

    answered = false;
    checkingAnswer = false;

    feedback.hidden = true;
    feedback.className = 'feedback';

    nextButton.hidden = true;
    nextButton.disabled = false;

    audioStatus.textContent = '';

    progressLabel.textContent =
        `Question ${currentIndex + 1} of ${
            activity.questions.length
        }`;

    progressBar.max =
        activity.questions.length;

    progressBar.value = currentIndex;

    questionText.textContent =
        question.question_text;

    renderQuestionVisual(question);

    answerOptions.replaceChildren();

    question.options.forEach(option => {
        const button =
            document.createElement('button');

        button.type = 'button';
        button.className = 'answer-button';

        addOptionVisual(button, option);

        const label =
            document.createElement('span');

        label.textContent =
            option.option_text;

        button.appendChild(label);

        button.addEventListener(
            'click',
            () => {
                selectAnswer(
                    question,
                    option,
                    button
                );
            }
        );

        answerOptions.appendChild(button);
    });
}

// Check the selected answer using the backend API
async function selectAnswer(
    question,
    option,
    button
) {
    if (checkingAnswer || answered) {
        return;
    }

    const performanceRun =
        beginPerformanceMeasurement();

    checkingAnswer = true;

    const buttons =
        answerOptions.querySelectorAll('button');

    buttons.forEach(item => {
        item.disabled = true;
        item.classList.remove('selected');
    });

    // Provide immediate visual acknowledgement
    button.classList.add('selected');

    feedback.className = 'feedback';

    feedback.textContent =
        'Checking your answer...';

    feedback.hidden = false;

    // Measure immediate visual response
    measureVisualFeedback(
        performanceRun,
        'visual'
    );

    try {
        const result = await api.post(
            `/activities/${activity.activity_id}/check-answer`,
            {
                question_id: question.question_id,
                option_id: option.option_id
            }
        );

        answered = true;

        // Prepare answers for progress tracking
        answers.push({
            question_id: question.question_id,
            selected_option_id: option.option_id
        });

        if (result.is_correct) {
            correctAnswers++;

            button.classList.add('correct');

            feedback.classList.add('success');

            feedback.textContent =
                `✓ ${result.message}`;
        } else {
            button.classList.add('incorrect');

            feedback.classList.add('warning');

            feedback.textContent =
                `♡ ${result.message}`;
        }

        // Measure correctness feedback presentation
        measureVisualFeedback(
            performanceRun,
            'answer'
        );

        // Measure audio feedback
        if (
            readFeedback.checked &&
            speechAvailable
        ) {
            if (performanceRun) {
                performanceRun.audioTimer =
                    setTimeout(() => {
                        markAudioUnavailable(
                            performanceRun,
                            'No start detected within 5 s'
                        );
                    }, 5000);
            }

            // Audio failure must not undo a successful answer
            try {
                speakText(
                    result.message,
                    performanceRun
                );
            } catch (audioError) {
                markAudioUnavailable(
                    performanceRun,
                    'Audio start failed'
                );

                audioStatus.textContent =
                    'Unable to play audio. You can read the question.';
            }
        } else {
            markAudioUnavailable(
                performanceRun,
                speechAvailable
                    ? 'Audio disabled'
                    : 'Audio unavailable'
            );
        }

        progressBar.value = answers.length;

        const lastQuestion =
            currentIndex ===
            activity.questions.length - 1;

        nextButton.textContent = lastQuestion
            ? 'Finish activity'
            : 'Next question';

        nextButton.hidden = false;

    } catch (error) {
        if (
            error.status === 401 ||
            error.status === 403
        ) {
            window.location.replace('/');
            return;
        }

        feedback.className = 'feedback warning';

        feedback.textContent =
            'Unable to check your answer. Please try again.';

        updatePerformanceField(
            performanceRun,
            'answer',
            'Request failed'
        );

        markAudioUnavailable(
            performanceRun,
            'Not played'
        );

        buttons.forEach(item => {
            item.disabled = false;
            item.classList.remove('selected');
        });

    } finally {
        checkingAnswer = false;
    }
}

// Prepare result submission data
function buildResultPayload() {
    return {
        activity_id: activity.activity_id,
        attempt_token: attemptToken,
        answers: answers
    };
}

// Result submission state
const rewardDisplay =
    document.getElementById('rewardDisplay');

const earnedPoints =
    document.getElementById('earnedPoints');

const saveStatus =
    document.getElementById('saveStatus');

const retrySaveButton =
    document.getElementById('retrySaveButton');

let pendingResult = null;
let savingResult = false;
let resultSaved = false;

// Save the completed learning activity
async function saveActivityResult() {
    if (
        !pendingResult ||
        savingResult ||
        resultSaved
    ) {
        return;
    }

    savingResult = true;

    retrySaveButton.hidden = true;
    restartButton.disabled = true;

    saveStatus.className = 'save-note';

    saveStatus.textContent =
        'Saving your progress...';

    try {
        const data = await api.post(
            '/progress/results',
            pendingResult
        );

        const result = data.result;

        resultSaved = true;

        // Display the score calculated by the backend
        finalScore.textContent =
            `${result.correct_answers} / ${result.total_questions}`;

        earnedPoints.textContent =
            `+${result.points}`;

        rewardDisplay.hidden = false;

        saveStatus.className =
            'save-note save-status-ok';

        saveStatus.textContent =
            '✓ Your progress has been saved!';

        restartButton.disabled = false;

    } catch (error) {
        saveStatus.className =
            'save-note save-status-error';

        if (
            error.status === 401 ||
            error.status === 403
        ) {
            saveStatus.textContent =
                'Your session has ended. Please sign in and practise again.';

            restartButton.disabled = false;

            return;
        }

        if (
            [400, 404, 409].includes(error.status)
        ) {
            saveStatus.textContent =
                'Unable to save this activity. Please start a new practice.';

            restartButton.disabled = false;

            return;
        }

        saveStatus.textContent =
            'Your result has not been confirmed. Please try saving again before leaving.';

        retrySaveButton.hidden = false;

    } finally {
        savingResult = false;
    }
}

// Display the activity completion page
function finishActivity() {
    if (
        !answered ||
        pendingResult ||
        answers.length !== activity.questions.length
    ) {
        return;
    }

    if (speechAvailable) {
        stopSpeech();
    }

    resetPerformanceMonitor();

    const resultPayload =
        buildResultPayload();

    // Keep the same submission for possible retries
    pendingResult = {
        activity_id: resultPayload.activity_id,

        attempt_token: resultPayload.attempt_token,

        answers: resultPayload.answers.map(
            answer => ({ ...answer })
        )
    };

    resultSaved = false;

    activityContent.hidden = true;
    completionContent.hidden = false;

    rewardDisplay.hidden = true;
    retrySaveButton.hidden = true;

    finalScore.textContent =
        `${correctAnswers} / ${answers.length}`;

    document.getElementById(
        'completionTitle'
    ).focus();

    saveActivityResult();
}

// Retry the same result submission
retrySaveButton.addEventListener(
    'click',
    saveActivityResult
);

// Move to the next question
nextButton.addEventListener('click', () => {
    if (!answered || checkingAnswer) {
        return;
    }

    if (speechAvailable) {
        stopSpeech();
    }

    if (
        currentIndex <
        activity.questions.length - 1
    ) {
        currentIndex++;

        renderQuestion();

        questionText.focus();
    } else {
        finishActivity();
    }
});

// Read the current question and answer options
listenButton.addEventListener('click', () => {
    if (!activity) {
        return;
    }

    const question =
        activity.questions[currentIndex];

    const options = question.options
        .map(option => option.option_text)
        .join(', ');

    speakText(
        `${question.question_text}. Choose from: ${options}.`
    );
});

// Start a new learning attempt
function startAttempt() {
    currentIndex = 0;
    correctAnswers = 0;
    answers = [];

    attemptToken =
        window.crypto.randomUUID();

    pendingResult = null;
    savingResult = false;
    resultSaved = false;

    rewardDisplay.hidden = true;
    retrySaveButton.hidden = true;
    restartButton.disabled = false;

    saveStatus.className = 'save-note';
    saveStatus.textContent = '';

    completionContent.hidden = true;
    activityContent.hidden = false;

    renderQuestion();
}

// Load activity details from the backend
async function loadActivity() {
    resetPerformanceMonitor();

    activityContent.hidden = true;
    completionContent.hidden = true;
    retryButton.hidden = true;

    pageStatus.className = 'page-status';

    pageStatus.textContent =
        'Loading activity...';

    pageStatus.hidden = false;

    try {
        const authData =
            await api.get('/auth/me');

        if (authData.user.role !== 'child') {
            window.location.replace(
                '/teacher/dashboard.html'
            );

            return;
        }

        const params = new URLSearchParams(
            window.location.search
        );

        const activityId =
            Number(params.get('id'));

        if (
            !Number.isSafeInteger(activityId) ||
            activityId <= 0
        ) {
            throw new Error('Invalid activity');
        }

        const data = await api.get(
            `/activities/${activityId}`
        );

        activity = data.activity;

        if (
            !activity.questions ||
            activity.questions.length === 0
        ) {
            showPageError(
                'No questions are available yet.'
            );

            return;
        }

        activityTitle.textContent =
            activity.title;

        document.title =
            `${activity.title} | PPDK Learning`;

        pageStatus.hidden = true;

        startAttempt();

    } catch (error) {
        if (error.status === 401) {
            window.location.replace('/');
            return;
        }

        showPageError(
            'Unable to load activity. Please try again.'
        );
    }
}

// Register retry and restart buttons
retryButton.addEventListener(
    'click',
    loadActivity
);

restartButton.addEventListener(
    'click',
    loadActivity
);

// Stop speech when leaving the page
window.addEventListener('pagehide', () => {
    resetPerformanceMonitor();

    if (speechAvailable) {
        stopSpeech();
    }
});

// Initialise the activity page
loadActivity();
