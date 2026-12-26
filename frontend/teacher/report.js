const pageStatus =
    document.getElementById('pageStatus');

const reportContent =
    document.getElementById('reportContent');

const retryButton =
    document.getElementById('retryButton');

const printButton =
    document.getElementById('printButton');

// Read the selected student ID from the URL
const params = new URLSearchParams(
    window.location.search
);

const studentId = params.get('id');

// No student ID means the overall report
const isStudentReport = params.has('id');

// Convert category names into readable labels
const categoryNames = {
    literacy: 'Literacy',
    numeracy: 'Numeracy',
    cognitive: 'Cognitive Skills',
    communication: 'Communication',
    living_social: 'Living and Social Skills'
};

// Create an element containing safe text
function createElement(tag, className, text) {
    const element = document.createElement(tag);

    if (className) {
        element.className = className;
    }

    if (text !== undefined) {
        element.textContent = text;
    }

    return element;
}

// Format a date for the report
function formatDate(value) {
    if (!value) {
        return 'No records yet';
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return 'Date unavailable';
    }

    return date.toLocaleString('en-GB', {
        dateStyle: 'medium',
        timeStyle: 'short'
    });
}

// Format a learning category
function formatCategory(category) {
    return categoryNames[category] || category;
}

// Create a report summary card
function createSummaryCard(label, value) {
    const card = createElement(
        'article',
        'stat-card'
    );

    card.appendChild(
        createElement('h3', '', label)
    );

    card.appendChild(
        createElement('p', 'stat-value', value)
    );

    return card;
}

// Display report summary cards
function renderSummary(summary) {
    const grid =
        document.getElementById('summaryGrid');

    grid.replaceChildren();

    if (isStudentReport) {
        grid.appendChild(
            createSummaryCard(
                'Learning Attempts',
                summary.total_attempts
            )
        );

        grid.appendChild(
            createSummaryCard(
                'Completed Activities',
                summary.completed_activities
            )
        );

    } else {
        grid.appendChild(
            createSummaryCard(
                'Total Students',
                summary.total_students
            )
        );

        grid.appendChild(
            createSummaryCard(
                'Active Students',
                summary.active_students
            )
        );

        grid.appendChild(
            createSummaryCard(
                'Learning Attempts',
                summary.total_attempts
            )
        );
    }

    grid.appendChild(
        createSummaryCard(
            'Total Questions',
            summary.total_questions
        )
    );

    grid.appendChild(
        createSummaryCard(
            'Correct Answers',
            summary.correct_answers
        )
    );

    grid.appendChild(
        createSummaryCard(
            'Overall Accuracy',
            summary.total_questions > 0
                ? `${summary.accuracy}%`
                : 'Not started'
        )
    );

    grid.appendChild(
        createSummaryCard(
            'Reward Points',
            summary.total_points
        )
    );
}

// Display learning performance by category
function renderCategories(categories) {
    const section =
        document.getElementById('categorySection');

    const list =
        document.getElementById('categoryList');

    section.hidden = false;
    list.replaceChildren();

    if (categories.length === 0) {
        list.appendChild(
            createElement(
                'p',
                'empty-message',
                'No completed learning activities yet.'
            )
        );

        return;
    }

    for (const category of categories) {
        const card = createElement(
            'article',
            'category-card'
        );

        const heading = createElement(
            'div',
            'category-heading'
        );

        const name = formatCategory(category.category);

        heading.appendChild(
            createElement('h3', '', name)
        );

        heading.appendChild(
            createElement(
                'p',
                'category-accuracy',
                `${category.accuracy}%`
            )
        );

        const progress = createElement(
            'progress',
            'accuracy-bar'
        );

        progress.max = 100;
        progress.value = category.accuracy;

        progress.setAttribute(
            'aria-label',
            `${name} learning accuracy`
        );

        card.append(heading, progress);

        card.appendChild(
            createElement(
                'p',
                'category-details',
                `${category.correct_answers} of ` +
                `${category.total_questions} answers correct`
            )
        );

        card.appendChild(
            createElement(
                'p',
                'category-details',
                `${category.total_attempts} attempts · ` +
                `${category.total_points} reward points`
            )
        );

        list.appendChild(card);
    }
}

// Create a table heading row
function renderTableHeading(columns) {
    const head =
        document.getElementById('tableHead');

    head.replaceChildren();

    const row = document.createElement('tr');

    for (const column of columns) {
        const cell = createElement(
            'th',
            '',
            column
        );

        cell.scope = 'col';

        row.appendChild(cell);
    }

    head.appendChild(row);
}

// Create a table data cell
function appendCell(row, value) {
    row.appendChild(
        createElement('td', '', value)
    );
}

// Display an empty table message
function updateEmptyState(isEmpty, message) {
    const emptyMessage =
        document.getElementById('emptyMessage');

    const tableContainer =
        document.getElementById('tableContainer');

    emptyMessage.hidden = !isEmpty;
    emptyMessage.textContent = message;

    tableContainer.hidden = isEmpty;
}

// Display an individual student's learning history
function renderHistory(history) {
    document.getElementById('detailsTitle')
        .textContent = 'Learning History';

    document.getElementById('tableCaption')
        .textContent = 'Completed learning activities';

    renderTableHeading([
        'Activity',
        'Category',
        'Score',
        'Accuracy',
        'Points',
        'Completed At'
    ]);

    const body =
        document.getElementById('tableBody');

    body.replaceChildren();

    for (const record of history) {
        const row = document.createElement('tr');

        appendCell(row, record.title);

        appendCell(
            row,
            formatCategory(record.category)
        );

        appendCell(
            row,
            `${record.correct_answers}/${record.total_questions}`
        );

        appendCell(
            row,
            `${record.accuracy}%`
        );

        appendCell(row, record.points);

        appendCell(
            row,
            formatDate(record.completed_at)
        );

        body.appendChild(row);
    }

    updateEmptyState(
        history.length === 0,
        'This student has not completed any learning activities.'
    );
}

// Display the overall student report
function renderStudentTable(students) {
    document.getElementById('detailsTitle')
        .textContent = 'Student Performance';

    document.getElementById('tableCaption')
        .textContent = 'Learning summary of assigned students';

    renderTableHeading([
        'Student',
        'Attempts',
        'Correct Answers',
        'Accuracy',
        'Reward Points',
        'Last Activity'
    ]);

    const body =
        document.getElementById('tableBody');

    body.replaceChildren();

    for (const student of students) {
        const row = document.createElement('tr');

        const nameCell =
            document.createElement('td');

        const link = createElement(
            'a',
            '',
            student.full_name
        );

        link.href =
            '/teacher/report.html?id=' +
            encodeURIComponent(student.child_id);

        nameCell.appendChild(link);

        row.appendChild(nameCell);

        appendCell(row, student.total_attempts);

        appendCell(
            row,
            `${student.correct_answers}/${student.total_questions}`
        );

        appendCell(
            row,
            student.total_questions > 0
                ? `${student.accuracy}%`
                : 'Not started'
        );

        appendCell(row, student.total_points);

        appendCell(
            row,
            formatDate(student.last_completed_at)
        );

        body.appendChild(row);
    }

    updateEmptyState(
        students.length === 0,
        'No students have been assigned yet.'
    );
}

// Load the individual or overall report
async function loadReport() {
    pageStatus.hidden = false;
    pageStatus.textContent = 'Loading learning report...';

    reportContent.hidden = true;
    retryButton.hidden = true;

    printButton.disabled = true;

    try {
        // Verify the current teacher session
        const session = await api.get('/auth/me');

        if (session.user.role !== 'teacher') {
            window.location.replace('/child/home.html');
            return;
        }

        let report;

        if (isStudentReport) {
            if (!/^[1-9]\d*$/.test(studentId || '')) {
                pageStatus.textContent =
                    'Invalid student ID. Please return to the dashboard.';

                return;
            }

            report = await api.get(
                '/reports/student/' +
                encodeURIComponent(studentId)
            );

            document.getElementById('reportTitle')
                .textContent = report.student.full_name;

            document.getElementById('reportSubtitle')
                .textContent = 'Student Learning Report';

            renderSummary(report.summary);
            renderCategories(report.categories);
            renderHistory(report.history);

        } else {
            report = await api.get('/reports/summary');

            document.getElementById('reportTitle')
                .textContent = 'Overall Learning Report';

            document.getElementById('reportSubtitle')
                .textContent =
                `Teacher: ${session.user.full_name}`;

            document.getElementById('categorySection')
                .hidden = true;

            renderSummary(report.summary);
            renderStudentTable(report.students);
        }

        document.getElementById('reportDate')
            .textContent =
            `Generated on: ${formatDate(new Date())}`;

        pageStatus.hidden = true;
        reportContent.hidden = false;

        printButton.disabled = false;

    } catch (error) {
        if (error.status === 401) {
            window.location.replace('/');
            return;
        }

        if (error.status === 403) {
            window.location.replace('/child/home.html');
            return;
        }

        if (error.status === 400) {
            pageStatus.textContent =
                'Invalid student ID. Please return to the dashboard.';

            return;
        }

        if (error.status === 404) {
            pageStatus.textContent =
                'Student not found. Please return to the dashboard.';

            return;
        }

        pageStatus.textContent =
            'Unable to load the report. Please try again.';

        retryButton.hidden = false;
    }
}

// Retry failed requests
retryButton.addEventListener(
    'click',
    loadReport
);

// Print the currently displayed report
printButton.addEventListener('click', () => {
    if (!reportContent.hidden) {
        window.print();
    }
});

// Revalidate the page when restored from browser history
window.addEventListener('pageshow', event => {
    if (event.persisted) {
        loadReport();
    }
});

// Load report data
loadReport();