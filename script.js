document.addEventListener('DOMContentLoaded', () => {

    // --- Accordion Logic ---
    const accordionHeaders = document.querySelectorAll('.accordion-header');
    accordionHeaders.forEach(header => {
        header.addEventListener('click', () => {
            const item = header.parentElement;
            // Toggle active class on current item
            item.classList.toggle('active');
            
            // Optional: Close others
            // const siblings = document.querySelectorAll('.accordion-item');
            // siblings.forEach(sib => { if(sib !== item) sib.classList.remove('active') });
        });
    });

    // --- State Management ---
    const initialExperience = [
        {
            id: generateId(),
            title: 'Frontend Developer',
            company: 'Tech Corp Inc.',
            date: 'Jan 2021 - Present',
            description: 'Developed and maintained modern web applications using React and Node.js. Improved performance by 30%.'
        }
    ];

    const initialEducation = [
        {
            id: generateId(),
            degree: 'B.S. Computer Science',
            school: 'University of Technology',
            date: '2016 - 2020',
            description: 'Graduated with Honors. Specialized in Software Engineering and UI/UX Design.'
        }
    ];

    let state = {
        experience: [...initialExperience],
        education: [...initialEducation],
        themeColor: '#2563eb'
    };

    // --- DOM Elements ---
    // Inputs
    const inputs = {
        fullName: document.getElementById('fullName'),
        jobTitle: document.getElementById('jobTitle'),
        email: document.getElementById('email'),
        phone: document.getElementById('phone'),
        location: document.getElementById('location'),
        linkedin: document.getElementById('linkedin'),
        summary: document.getElementById('summary'),
        skills: document.getElementById('skillsInput')
    };

    // Preview Elements
    const preview = {
        name: document.getElementById('previewName'),
        title: document.getElementById('previewTitle'),
        email: document.getElementById('previewEmail'),
        phone: document.getElementById('previewPhone'),
        location: document.getElementById('previewLocation'),
        linkedin: document.getElementById('previewLinkedin'),
        summary: document.getElementById('previewSummary'),
        experienceList: document.getElementById('previewExperienceList'),
        educationList: document.getElementById('previewEducationList'),
        skillsList: document.getElementById('previewSkillsList')
    };

    const docRoot = document.documentElement;
    const themeOptions = document.querySelectorAll('.color-option');
    const aiSummaryBtn = document.getElementById('aiSummaryBtn');
    const aiOverlay = document.getElementById('aiOverlay');
    const clearBtn = document.getElementById('clearBtn');
    const downloadPdfBtn = document.getElementById('downloadPdfBtn');
    const resumeDocument = document.getElementById('resumeDocument');

    // --- Initialization ---
    initDynamicLists();
    updatePreview();

    // --- Event Listeners ---
    // Update live preview on typing
    Object.values(inputs).forEach(input => {
        if(input) input.addEventListener('input', updatePreview);
    });

    // Theme Picker
    themeOptions.forEach(option => {
        option.addEventListener('click', (e) => {
            // Remove active from all
            themeOptions.forEach(opt => opt.classList.remove('active'));
            // Add active to clicked
            e.target.classList.add('active');
            // Update color
            const color = e.target.getAttribute('data-color');
            state.themeColor = color;
            docRoot.style.setProperty('--accent-color', color);
            // Re-render preview to apply styles that might rely on state
            updatePreview();
        });
    });

    // AI Assist Simulation
    aiSummaryBtn.addEventListener('click', () => {
        aiOverlay.classList.add('active');
        
        // Simulating AI API Call
        setTimeout(() => {
            const currentTitle = inputs.jobTitle.value || 'professional';
            const enhancedText = `Dynamic and results-oriented ${currentTitle} with a proven track record of designing and implementing optimized, high-performance web solutions. Adept at collaborating with cross-functional teams to drive project success and deliver exceptional user experiences. Committed to continuous learning and leveraging cutting-edge technologies.`;
            
            inputs.summary.value = enhancedText;
            updatePreview();
            
            aiOverlay.classList.remove('active');
            
            // Visual feedback
            inputs.summary.style.borderColor = '#10b981';
            setTimeout(() => inputs.summary.style.borderColor = '', 2000);
            
        }, 2000);
    });

    // Clear Form
    clearBtn.addEventListener('click', () => {
        if(confirm('Are you sure you want to clear all data?')) {
            Object.values(inputs).forEach(input => {
                if(input) input.value = '';
            });
            state.experience = [];
            state.education = [];
            document.getElementById('experienceList').innerHTML = '';
            document.getElementById('educationList').innerHTML = '';
            updatePreview();
        }
    });

    // Download PDF (Using window.print for clean native handling based on CSS)
    downloadPdfBtn.addEventListener('click', () => {
        // Prepare print wrapper
        const printWrapper = document.getElementById('printWrapper');
        printWrapper.innerHTML = ''; // Clear prev
        
        // Clone the document for printing formatting
        const docClone = resumeDocument.cloneNode(true);
        // Apply inline style for accent color since CSS vars might not print correctly in all browsers
        docClone.style.setProperty('--accent-color', state.themeColor);
        
        printWrapper.appendChild(docClone);
        
        window.print();
    });

    // --- Dynamic Lists Handlers (Experience & Education) ---
    function initDynamicLists() {
        renderEditorList('experience', state.experience);
        renderEditorList('education', state.education);

        document.getElementById('addExperienceBtn').addEventListener('click', () => {
            state.experience.push({
                id: generateId(), title: '', company: '', date: '', description: ''
            });
            renderEditorList('experience', state.experience);
            focusLastAdded('experienceList');
        });

        document.getElementById('addEducationBtn').addEventListener('click', () => {
            state.education.push({
                id: generateId(), degree: '', school: '', date: '', description: ''
            });
            renderEditorList('education', state.education);
            focusLastAdded('educationList');
        });
    }

    function generateId() {
        return Math.random().toString(36).substr(2, 9);
    }

    function renderEditorList(type, dataArray) {
        const container = document.getElementById(`${type}List`);
        container.innerHTML = '';

        dataArray.forEach((item, index) => {
            const el = document.createElement('div');
            el.className = 'list-item';
            
            let fieldsHtml = '';
            if(type === 'experience') {
                fieldsHtml = `
                    <div class="form-grid">
                        <div class="form-group">
                            <label>Job Title</label>
                            <input type="text" data-id="${item.id}" data-field="title" value="${item.title}" placeholder="e.g. Senior Developer">
                        </div>
                        <div class="form-group">
                            <label>Company/Employer</label>
                            <input type="text" data-id="${item.id}" data-field="company" value="${item.company}" placeholder="e.g. Google">
                        </div>
                        <div class="form-group full-width">
                            <label>Date Range</label>
                            <input type="text" data-id="${item.id}" data-field="date" value="${item.date}" placeholder="e.g. Jan 2020 - Present">
                        </div>
                        <div class="form-group full-width">
                            <label>Description (Bulleted list recommended)</label>
                            <textarea data-id="${item.id}" data-field="description" placeholder="Describe your responsibilities and achievements...">${item.description}</textarea>
                        </div>
                    </div>
                `;
            } else if (type === 'education') {
                fieldsHtml = `
                    <div class="form-grid">
                        <div class="form-group">
                            <label>Degree/Certificate</label>
                            <input type="text" data-id="${item.id}" data-field="degree" value="${item.degree}" placeholder="e.g. B.S. in Computer Science">
                        </div>
                        <div class="form-group">
                            <label>School/University</label>
                            <input type="text" data-id="${item.id}" data-field="school" value="${item.school}" placeholder="e.g. Stanford University">
                        </div>
                        <div class="form-group full-width">
                            <label>Date Range</label>
                            <input type="text" data-id="${item.id}" data-field="date" value="${item.date}" placeholder="e.g. 2018 - 2022">
                        </div>
                        <div class="form-group full-width">
                            <label>Description (Optional)</label>
                            <textarea data-id="${item.id}" data-field="description" placeholder="Relevant coursework, honors, GPA...">${item.description}</textarea>
                        </div>
                    </div>
                `;
            }

            el.innerHTML = `
                <div class="list-item-header">
                    <strong>${type === 'experience' ? 'Experience #' + (index+1) : 'Education #' + (index+1)}</strong>
                    <button class="item-remove" data-id="${item.id}" title="Remove"><i class="fa-solid fa-xmark"></i></button>
                </div>
                ${fieldsHtml}
            `;

            container.appendChild(el);
        });

        // Attach listeners to new inputs
        const newInputs = container.querySelectorAll('input, document.querySelectorAll');
        container.querySelectorAll('input, textarea').forEach(input => {
            input.addEventListener('input', (e) => {
                const id = e.target.getAttribute('data-id');
                const field = e.target.getAttribute('data-field');
                const val = e.target.value;
                
                // Update State
                const item = state[type].find(i => i.id === id);
                if(item) {
                    item[field] = val;
                    updatePreview();
                }
            });
        });

        // Attach listeners to remove buttons
        container.querySelectorAll('.item-remove').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.currentTarget.getAttribute('data-id');
                state[type] = state[type].filter(i => i.id !== id);
                renderEditorList(type, state[type]);
                updatePreview();
            });
        });
    }

    function focusLastAdded(containerId) {
        const container = document.getElementById(containerId);
        const firstInput = container.querySelector('.list-item:last-child input');
        if(firstInput) {
            firstInput.focus();
            container.parentElement.scrollTop = container.parentElement.scrollHeight;
        }
    }


    // --- Core Update Function ---
    function updatePreview() {
        // Basic Info
        preview.name.textContent = inputs.fullName.value || 'Your Name';
        preview.title.textContent = inputs.jobTitle.value || 'Your Title';
        
        updateContactField(preview.email, inputs.email.value, 'fa-envelope');
        updateContactField(preview.phone, inputs.phone.value, 'fa-phone');
        updateContactField(preview.location, inputs.location.value, 'fa-location-dot');
        updateContactField(preview.linkedin, inputs.linkedin.value, 'fa-linkedin', 'fab');

        // Summary
        preview.summary.textContent = inputs.summary.value || 'Your professional summary will appear here.';

        // Skills
        const skillsArray = inputs.skills.value.split(',').map(s => s.trim()).filter(s => s);
        preview.skillsList.innerHTML = skillsArray.length > 0 
            ? skillsArray.map(skill => `<span class="skill-tag" style="background-color: ${hexToRgba(state.themeColor, 0.1)}; color: ${state.themeColor}">${skill}</span>`).join('')
            : '<span class="skill-tag">No skills added</span>';

        // Experience
        if (state.experience.length === 0) {
            preview.experienceList.innerHTML = '<p style="color: #6b7280; font-style: italic;">No experience listed.</p>';
        } else {
            preview.experienceList.innerHTML = state.experience.map(exp => `
                <div class="resume-item">
                    <div class="resume-item-header">
                        <div>
                            <div class="resume-item-title">${exp.title || 'Position Title'}</div>
                            <div class="resume-item-subtitle">${exp.company || 'Company Name'}</div>
                        </div>
                        <div class="resume-item-date" style="color: ${state.themeColor}">${exp.date || 'Date Range'}</div>
                    </div>
                    ${exp.description ? `<div class="resume-item-desc">${formatDescription(exp.description)}</div>` : ''}
                </div>
            `).join('');
        }

        // Education
        if (state.education.length === 0) {
            preview.educationList.innerHTML = '<p style="color: #6b7280; font-style: italic;">No education listed.</p>';
        } else {
            preview.educationList.innerHTML = state.education.map(edu => `
                <div class="resume-item">
                    <div class="resume-item-header">
                        <div>
                            <div class="resume-item-title">${edu.degree || 'Degree'}</div>
                            <div class="resume-item-subtitle">${edu.school || 'School/University'}</div>
                        </div>
                        <div class="resume-item-date" style="color: ${state.themeColor}">${edu.date || 'Date Range'}</div>
                    </div>
                    ${edu.description ? `<div class="resume-item-desc">${edu.description.replace(/\n/g, '<br>')}</div>` : ''}
                </div>
            `).join('');
        }
    }

    function updateContactField(element, value, iconClass, iconFamily = 'fa-solid') {
        if(value) {
            element.style.display = 'flex';
            element.innerHTML = `<i class="${iconFamily} ${iconClass}"></i> ${value}`;
        } else {
            element.style.display = 'none';
        }
    }
    
    // Helper to format text area into bullet points if they use hyphens or newlines implicitly
    function formatDescription(text) {
        if(!text) return '';
        // If user manually added hyphens or bullets, let's format it nicer.
        // For simplicity, just replacing newlines with line breaks here, 
        // but one could parse unordered lists.
        const lines = text.split('\\n');
        if(lines.length > 1) {
            return '<ul style="padding-left: 20px; list-style-type: disc;">' + 
                   lines.map(l => {
                       const clean = l.replace(/^[-*•]\\s*/, '').trim();
                       return clean ? `<li>${clean}</li>` : '';
                   }).join('') +
                   '</ul>';
        }
        return text.replace(/\\n/g, '<br>');
    }

    function hexToRgba(hex, alpha) {
        const r = parseInt(hex.slice(1, 3), 16);
        const g = parseInt(hex.slice(3, 5), 16);
        const b = parseInt(hex.slice(5, 7), 16);
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }

});
