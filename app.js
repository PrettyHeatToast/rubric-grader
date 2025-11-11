// State Management
const state = {
  rubric: null,
  currentSelections: {},
  gradedStudents: [],
  maxScore: 0
};

// Example rubric data
const exampleRubric = {
  "rubricTitle": "Rubriek Platenhoes",
  "criteria": [
    {
      "name": "Gebruik van secundaire kleuren",
      "levels": [
        {
          "label": "Niet voldaan",
          "points": 0,
          "description": "Geen gebruik van secundaire kleuren."
        },
        {
          "label": "Voldoende",
          "points": 1,
          "description": "1 secundaire kleur aanwezig maar beperkt toegepast."
        },
        {
          "label": "Goed",
          "points": 2,
          "description": "1 secundaire kleur correct en zichtbaar gebruikt."
        },
        {
          "label": "Uitstekend",
          "points": 3,
          "description": "Meerdere secundaire kleuren creatief en bewust toegepast."
        }
      ]
    },
    {
      "name": "Gebruik van tertiaire kleuren",
      "levels": [
        {
          "label": "Niet voldaan",
          "points": 0,
          "description": "Geen of 1 tertiaire kleur(en) aanwezig."
        },
        {
          "label": "Voldoende",
          "points": 1,
          "description": "2 tertiaire kleuren aanwezig maar beperkt toegepast."
        },
        {
          "label": "Goed",
          "points": 2,
          "description": "Minstens 2 tertiaire kleuren correct toegepast."
        },
        {
          "label": "Uitstekend",
          "points": 3,
          "description": "Meer dan 2 tertiaire kleuren creatief geïntegreerd in het geheel."
        }
      ]
    },
    {
      "name": "Abstracte vormen",
      "levels": [
        {
          "label": "Niet voldaan",
          "points": 0,
          "description": "Minder dan 3 vormen aanwezig of niet abstract."
        },
        {
          "label": "Voldoende",
          "points": 1,
          "description": "3 abstracte vormen aanwezig maar weinig variatie."
        },
        {
          "label": "Goed",
          "points": 2,
          "description": "Minstens 3 duidelijke, verschillende abstracte vormen aanwezig."
        },
        {
          "label": "Uitstekend",
          "points": 3,
          "description": "Vormen zijn gevarieerd, expressief en versterken de compositie."
        }
      ]
    },
    {
      "name": "Kleurgebruik en sfeer",
      "levels": [
        {
          "label": "Niet voldaan",
          "points": 0,
          "description": "Kleurgebruik past niet bij het gekozen muzieknummer."
        },
        {
          "label": "Voldoende",
          "points": 1,
          "description": "Enkele kleuren passen bij de sfeer."
        },
        {
          "label": "Goed",
          "points": 2,
          "description": "Kleurgebruik past goed bij de sfeer van het nummer."
        },
        {
          "label": "Uitstekend",
          "points": 3,
          "description": "Kleurgebruik versterkt de emotie en sfeer op een overtuigende manier."
        }
      ]
    }
  ]
}
;

// DOM Elements
const elements = {
  settingsBtn: document.getElementById('settingsBtn'),
  settingsModal: document.getElementById('settingsModal'),
  closeModalBtn: document.getElementById('closeModalBtn'),
  cancelModalBtn: document.getElementById('cancelModalBtn'),
  jsonInput: document.getElementById('jsonInput'),
  jsonPreview: document.getElementById('jsonPreview'),
  previewContent: document.getElementById('previewContent'),
  loadExampleBtn: document.getElementById('loadExampleBtn'),
  loadRubricBtn: document.getElementById('loadRubricBtn'),
  alertContainer: document.getElementById('alertContainer'),
  emptyState: document.getElementById('emptyState'),
  gradingForm: document.getElementById('gradingForm'),
  studentName: document.getElementById('studentName'),
  nameError: document.getElementById('nameError'),
  rubricTitle: document.getElementById('rubricTitle'),
  criteriaContainer: document.getElementById('criteriaContainer'),
  comments: document.getElementById('comments'),
  totalScore: document.getElementById('totalScore'),
  nextStudentBtn: document.getElementById('nextStudentBtn'),
  clearBtn: document.getElementById('clearBtn'),
  exportBtn: document.getElementById('exportBtn'),
  studentCounter: document.getElementById('studentCounter')
};

// Event Listeners
function initEventListeners() {
  elements.settingsBtn.addEventListener('click', openModal);
  elements.closeModalBtn.addEventListener('click', closeModal);
  elements.cancelModalBtn.addEventListener('click', closeModal);
  elements.settingsModal.addEventListener('click', (e) => {
    if (e.target === elements.settingsModal) closeModal();
  });
  
  elements.jsonInput.addEventListener('input', handleJsonInput);
  elements.loadExampleBtn.addEventListener('click', loadExampleRubric);
  elements.loadRubricBtn.addEventListener('click', loadRubricFromTextarea);
  
  elements.studentName.addEventListener('input', validateStudentName);
  elements.nextStudentBtn.addEventListener('click', saveAndNextStudent);
  elements.clearBtn.addEventListener('click', clearForm);
  elements.exportBtn.addEventListener('click', exportPDFs);
}

// Modal Functions
function openModal() {
  elements.settingsModal.classList.add('active');
  // Pre-populate with example if empty
  if (!elements.jsonInput.value.trim()) {
    elements.jsonInput.value = JSON.stringify(exampleRubric, null, 2);
    updateJsonPreview();
  }
}

function closeModal() {
  elements.settingsModal.classList.remove('active');
  elements.alertContainer.innerHTML = '';
}

// Alert Functions
function showAlert(message, type = 'info') {
  const alert = document.createElement('div');
  alert.className = `alert alert-${type}`;
  alert.textContent = message;
  elements.alertContainer.innerHTML = '';
  elements.alertContainer.appendChild(alert);
}

// Handle JSON Input with Real-time Preview
let previewTimeout;
function handleJsonInput() {
  // Debounce the preview update
  clearTimeout(previewTimeout);
  previewTimeout = setTimeout(() => {
    updateJsonPreview();
  }, 300);
}

// Update JSON Preview Panel
function updateJsonPreview() {
  const jsonText = elements.jsonInput.value.trim();
  
  if (!jsonText) {
    elements.previewContent.innerHTML = '<p style="color: var(--color-text-secondary);">Voer JSON in om voorbeeld te zien...</p>';
    elements.loadRubricBtn.disabled = true;
    return;
  }
  
  try {
    const rubricData = JSON.parse(jsonText);
    
    // Validate basic structure
    if (!rubricData.rubricTitle || !rubricData.criteria || !Array.isArray(rubricData.criteria)) {
      throw new Error('Invalid structure');
    }
    
    // Create preview HTML
    let previewHTML = '<div style="color: var(--color-success); font-weight: var(--font-weight-medium); margin-bottom: var(--space-12);">✓ Geldig JSON</div>';
    previewHTML += `<div style="margin-bottom: var(--space-8);"><strong>Titel:</strong> ${rubricData.rubricTitle}</div>`;
    previewHTML += `<div style="margin-bottom: var(--space-8);"><strong>Aantal criteria:</strong> ${rubricData.criteria.length}</div>`;
    previewHTML += '<div><strong>Criteria:</strong></div>';
    previewHTML += '<ul style="margin: var(--space-8) 0 0 var(--space-20); padding: 0;">';
    
    rubricData.criteria.forEach(criterion => {
      if (criterion.name && criterion.levels) {
        previewHTML += `<li style="margin-bottom: var(--space-4);">${criterion.name} (${criterion.levels.length} niveaus)</li>`;
      }
    });
    
    previewHTML += '</ul>';
    
    elements.previewContent.innerHTML = previewHTML;
    elements.loadRubricBtn.disabled = false;
    
  } catch (error) {
    elements.previewContent.innerHTML = `
      <div style="color: var(--color-error); font-weight: var(--font-weight-medium); margin-bottom: var(--space-8);">✗ Ongeldig JSON</div>
      <div style="font-size: var(--font-size-xs); color: var(--color-text-secondary);">Controleer de JSON syntax en structuur.</div>
    `;
    elements.loadRubricBtn.disabled = true;
  }
}

// Load Rubric from Textarea
function loadRubricFromTextarea() {
  const jsonText = elements.jsonInput.value.trim();
  
  if (!jsonText) {
    showAlert('Voer rubric JSON in.', 'error');
    return;
  }
  
  try {
    const rubricData = JSON.parse(jsonText);
    validateAndLoadRubric(rubricData);
  } catch (error) {
    showAlert('Ongeldig JSON. Controleer het formaat.', 'error');
  }
}

// Load Example Rubric
function loadExampleRubric() {
  elements.jsonInput.value = JSON.stringify(exampleRubric, null, 2);
  updateJsonPreview();
}

// Validate and Load Rubric
function validateAndLoadRubric(rubricData) {
  // Validate rubric structure
  if (!rubricData.rubricTitle || !rubricData.criteria || !Array.isArray(rubricData.criteria)) {
    showAlert('Ongeldige rubric structuur. Controleer het JSON formaat.', 'error');
    return;
  }
  
  // Validate criteria
  for (const criterion of rubricData.criteria) {
    if (!criterion.name || !criterion.levels || !Array.isArray(criterion.levels)) {
      showAlert('Ongeldige criterium structuur. Elk criterium moet een naam en niveaus hebben.', 'error');
      return;
    }
    
    for (const level of criterion.levels) {
      if (!level.label || level.points === undefined || !level.description) {
        showAlert('Ongeldige niveau structuur. Elk niveau moet een label, punten en beschrijving hebben.', 'error');
        return;
      }
    }
  }
  
  // Load rubric
  state.rubric = rubricData;
  calculateMaxScore();
  renderRubric();
  showAlert('Rubric succesvol geladen!', 'success');
  
  setTimeout(() => {
    closeModal();
  }, 1500);
}

// Calculate Maximum Score
function calculateMaxScore() {
  state.maxScore = 0;
  if (state.rubric) {
    state.rubric.criteria.forEach(criterion => {
      const maxPoints = Math.max(...criterion.levels.map(level => level.points));
      state.maxScore += maxPoints;
    });
  }
}

// Render Rubric
function renderRubric() {
  elements.emptyState.classList.add('hidden');
  elements.gradingForm.classList.remove('hidden');
  
  elements.rubricTitle.textContent = state.rubric.rubricTitle;
  elements.criteriaContainer.innerHTML = '';
  
  state.rubric.criteria.forEach((criterion, criterionIndex) => {
    const criterionEl = document.createElement('div');
    criterionEl.className = 'criterion';
    criterionEl.innerHTML = `
      <h3 class="criterion-name">${criterion.name}</h3>
      <div class="levels" data-criterion-index="${criterionIndex}"></div>
    `;
    
    const levelsContainer = criterionEl.querySelector('.levels');
    criterion.levels.forEach((level, levelIndex) => {
      const levelEl = document.createElement('div');
      levelEl.className = 'level';
      levelEl.dataset.criterionIndex = criterionIndex;
      levelEl.dataset.levelIndex = levelIndex;
      levelEl.innerHTML = `
        <div class="level-header">
          <span class="level-label">${level.label}</span>
          <span class="level-points">${level.points} pts</span>
        </div>
        <div class="level-description">${level.description}</div>
      `;
      
      levelEl.addEventListener('click', () => selectLevel(criterionIndex, levelIndex));
      levelsContainer.appendChild(levelEl);
    });
    
    elements.criteriaContainer.appendChild(criterionEl);
  });
  
  updateTotalScore();
}

// Select Level
function selectLevel(criterionIndex, levelIndex) {
  // Deselect all levels in this criterion
  const criterionLevels = document.querySelectorAll(`[data-criterion-index="${criterionIndex}"]`);
  criterionLevels.forEach(el => el.classList.remove('selected'));
  
  // Select the clicked level
  const selectedLevel = document.querySelector(`[data-criterion-index="${criterionIndex}"][data-level-index="${levelIndex}"]`);
  selectedLevel.classList.add('selected');
  
  // Update state
  const points = state.rubric.criteria[criterionIndex].levels[levelIndex].points;
  const label = state.rubric.criteria[criterionIndex].levels[levelIndex].label;
  const description = state.rubric.criteria[criterionIndex].levels[levelIndex].description;
  
  state.currentSelections[criterionIndex] = {
    levelIndex,
    points,
    label,
    description
  };
  
  updateTotalScore();
}

// Update Total Score
function updateTotalScore() {
  let currentScore = 0;
  Object.values(state.currentSelections).forEach(selection => {
    currentScore += selection.points;
  });
  
  elements.totalScore.textContent = `${currentScore} / ${state.maxScore}`;
}

// Validate Student Name
function validateStudentName() {
  const name = elements.studentName.value.trim();
  const isValid = name.length > 0;
  
  if (isValid) {
    elements.studentName.classList.remove('error');
    elements.nameError.classList.add('hidden');
    elements.nextStudentBtn.disabled = false;
  } else {
    elements.nextStudentBtn.disabled = true;
  }
  
  return isValid;
}

// Save and Next Student
function saveAndNextStudent() {
  if (!validateStudentName()) {
    elements.studentName.classList.add('error');
    elements.nameError.classList.remove('hidden');
    return;
  }
  
  // Check if all criteria have selections
  const allCriteriaSelected = state.rubric.criteria.every((_, index) => {
    return state.currentSelections[index] !== undefined;
  });
  
  if (!allCriteriaSelected) {
    alert('Selecteer een niveau voor alle criteria voordat u doorgaat.');
    return;
  }
  
  // Calculate total score
  let totalScore = 0;
  Object.values(state.currentSelections).forEach(selection => {
    totalScore += selection.points;
  });
  
  // Save student data
  const studentData = {
    name: elements.studentName.value.trim(),
    rubricTitle: state.rubric.rubricTitle,
    criteria: state.rubric.criteria.map((criterion, index) => ({
      name: criterion.name,
      selectedLevel: state.currentSelections[index]
    })),
    totalScore,
    maxScore: state.maxScore,
    comments: elements.comments.value.trim(),
    timestamp: new Date().toISOString()
  };
  
  state.gradedStudents.push(studentData);
  updateStudentCounter();
  clearForm();
  
  // Show export button if at least one student graded
  if (state.gradedStudents.length > 0) {
    elements.exportBtn.classList.remove('hidden');
  }
}

// Clear Form
function clearForm() {
  elements.studentName.value = '';
  elements.comments.value = '';
  elements.studentName.classList.remove('error');
  elements.nameError.classList.add('hidden');
  elements.nextStudentBtn.disabled = true;
  
  // Clear selections
  state.currentSelections = {};
  document.querySelectorAll('.level.selected').forEach(el => el.classList.remove('selected'));
  updateTotalScore();
  
  // Scroll to top
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Update Student Counter
function updateStudentCounter() {
  elements.studentCounter.textContent = `Studenten beoordeeld: ${state.gradedStudents.length}`;
}

// Export PDFs with Visual Rubric (matches on-screen grading UI more closely)
async function exportPDFs() {
  if (state.gradedStudents.length === 0) {
    alert('Geen studenten om te exporteren. Beoordeel eerst minstens één student.');
    return;
  }

  const { jsPDF } = window.jspdf;

  for (const student of state.gradedStudents) {
    const pdf = new jsPDF();
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const margin = 15;
    let yPosition = margin;

    // Helper to check page overflow
    const checkPageOverflow = (requiredSpace) => {
      if (yPosition + requiredSpace > pageHeight - margin) {
        pdf.addPage();
        yPosition = margin;
        return true;
      }
      return false;
    };

    // Header - Student Name
  pdf.setFontSize(18);
  pdf.setFont(undefined, 'bold');
  pdf.text(`Student: ${student.name || ''}`, margin, yPosition);
  yPosition += 8;

    // Rubric Title
  pdf.setFontSize(14);
  pdf.setFont(undefined, 'bold');
  pdf.text(student.rubricTitle || state.rubric?.rubricTitle || '', margin, yPosition);
  yPosition += 6;

    // Date
  pdf.setFontSize(9);
  pdf.setFont(undefined, 'normal');
  const date = new Date(student.timestamp).toLocaleDateString('nl-NL');
  pdf.text(`Datum: ${date}`, margin, yPosition);
  yPosition += 8;

    // Divider
  pdf.setDrawColor(150);
  pdf.setLineWidth(0.5);
  pdf.line(margin, yPosition, pageWidth - margin, yPosition);
  yPosition += 6;

    // Render each criterion as a visual rubric grid
    student.criteria.forEach((criterion, criterionIndex) => {
      // Get all levels for this criterion from the original rubric
      const allLevels = state.rubric.criteria[criterionIndex].levels;

      // Fix: use nullish coalescing so index 0 is treated correctly
      const selectedLevelIndex = (criterion.selectedLevel && (criterion.selectedLevel.levelIndex ??
        allLevels.findIndex(l => l.label === criterion.selectedLevel.label))) ?? -1;

  // Criterion name
  checkPageOverflow(14);
  pdf.setFontSize(11);
  pdf.setFont(undefined, 'bold');
  pdf.text(criterion.name, margin, yPosition);
  yPosition += 5;

      // Calculate grid dimensions
    const availableWidth = pageWidth - 2 * margin;
    const cellWidth = availableWidth / allLevels.length;
    // Smaller header/description to make rows more compact
    const headerHeight = 10;
    const descriptionHeight = 12; // description area height
    const totalHeight = headerHeight + descriptionHeight + 4;

      checkPageOverflow(totalHeight + 6);
      const gridStartY = yPosition;

      // Draw grid cells for each level
      allLevels.forEach((level, levelIndex) => {
        const x = margin + (levelIndex * cellWidth);
        const isSelected = levelIndex === selectedLevelIndex;

        // Draw cell background (highlight if selected)
        if (isSelected) {
          // light teal background
          pdf.setFillColor(220, 245, 247);
          pdf.rect(x, gridStartY, cellWidth, totalHeight, 'F');
        }

        // Draw cell border (thicker if selected)
        if (isSelected) {
          pdf.setDrawColor(33, 128, 141);
          pdf.setLineWidth(1.2);
        } else {
          pdf.setDrawColor(180);
          pdf.setLineWidth(0.3);
        }
        pdf.rect(x, gridStartY, cellWidth, totalHeight);

  // Header section (label + points)
  pdf.setFontSize(8);
  pdf.setFont(undefined, 'bold');
  const labelText = level.label;
  pdf.setTextColor(0);
  pdf.text(labelText, x + 4, gridStartY + 5);

  pdf.setFontSize(7);
  pdf.setFont(undefined, 'normal');
  const pointsText = `${level.points} pts`;
  pdf.text(pointsText, x + 4, gridStartY + 8);

        // Divider line
        pdf.setDrawColor(200);
        pdf.setLineWidth(0.2);
        pdf.line(x + 1, gridStartY + headerHeight, x + cellWidth - 1, gridStartY + headerHeight);

        // Description section (wrap)
        pdf.setFontSize(6);
        pdf.setFont(undefined, 'normal');
        const descLines = pdf.splitTextToSize(level.description, cellWidth - 8);
        let descY = gridStartY + headerHeight + 3;
        descLines.slice(0, 3).forEach(line => { // allow up to 3 lines
          pdf.text(line, x + 4, descY);
          descY += 3;
        });

        // Add checkmark if selected (right-top of cell)
        if (isSelected) {
          pdf.setFontSize(10);
          pdf.setFont(undefined, 'bold');
          pdf.setTextColor(33, 128, 141);
          pdf.text('✓', x + cellWidth - 8, gridStartY + headerHeight + 1);
          pdf.setTextColor(0);
        }
      });

      yPosition = gridStartY + totalHeight + 6;
    });

    // Final divider
    checkPageOverflow(20);
    pdf.setDrawColor(150);
    pdf.setLineWidth(0.5);
    pdf.line(margin, yPosition, pageWidth - margin, yPosition);
    yPosition += 8;

    // Total Score Box (centered, bold)
    checkPageOverflow(20);
    pdf.setFillColor(240, 248, 255);
    pdf.roundedRect(margin, yPosition, pageWidth - 2 * margin, 14, 2, 2, 'FD');
    pdf.setFontSize(12);
    pdf.setFont(undefined, 'bold');
    pdf.setTextColor(33, 128, 141);
    const scoreText = `Totaal: ${student.totalScore} / ${student.maxScore} punten`;
    const scoreWidth = pdf.getTextWidth(scoreText);
    pdf.text(scoreText, (pageWidth - scoreWidth) / 2, yPosition + 9);
    pdf.setTextColor(0);
    yPosition += 20;

    // Comments section
    if (student.comments) {
      checkPageOverflow(20);
      pdf.setFontSize(10);
      pdf.setFont(undefined, 'bold');
      pdf.text('Opmerkingen:', margin, yPosition);
      yPosition += 6;

      pdf.setFontSize(9);
      pdf.setFont(undefined, 'normal');
      const commentLines = pdf.splitTextToSize(student.comments, pageWidth - 2 * margin);
      commentLines.forEach(line => {
        checkPageOverflow(6);
        pdf.text(line, margin, yPosition);
        yPosition += 5.2;
      });
    }

    // Save PDF
    const safeName = (student.name || 'student').replace(/[^a-z0-9]/gi, '_');
    const fileName = `${safeName}_rubric.pdf`;
    pdf.save(fileName);

    // Add small delay between downloads
    await new Promise(resolve => setTimeout(resolve, 500));
  }

  alert(`${state.gradedStudents.length} PDF(s) succesvol geëxporteerd!`);
}

// Initialize App
function init() {
  initEventListeners();
  updateStudentCounter();
}

// Start the app
init();