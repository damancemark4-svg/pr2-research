/**
 * MindPulse AI - Mental Well-being Assessment Website for Senior High School Students
 * Vanilla JavaScript Architecture (ES6+)
 */

document.addEventListener('DOMContentLoaded', () => {

    // 1. LOADING SCREEN HANDLER
    const loadingScreen = document.getElementById('loading-screen');
    if (loadingScreen) {
        setTimeout(() => {
            loadingScreen.classList.add('fade-out');
        }, 1000);
    }

    // 2. SCROLL PROGRESS BAR
    const scrollProgress = document.getElementById('scroll-progress');
    const backToTopBtn = document.getElementById('back-to-top');

    const updateScrollProgress = () => {
        if (scrollProgress) {
            const totalHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
            const progress = totalHeight > 0 ? (window.scrollY / totalHeight) * 100 : 0;
            scrollProgress.style.width = `${progress}%`;
        }

        if (backToTopBtn) {
            if (window.scrollY > 400) {
                backToTopBtn.classList.add('show');
            } else {
                backToTopBtn.classList.remove('show');
            }
        }
    };

    window.addEventListener('scroll', updateScrollProgress);
    updateScrollProgress();

    if (backToTopBtn) {
        backToTopBtn.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // 3. DARK / LIGHT MODE TOGGLE
    const themeToggleBtn = document.getElementById('theme-toggle');
    const htmlElement = document.documentElement;

    if (themeToggleBtn) {
        const themeIcon = themeToggleBtn.querySelector('i');

        const savedTheme = localStorage.getItem('mindpulse_theme') || 'dark';
        htmlElement.setAttribute('data-theme', savedTheme);
        updateThemeIcon(savedTheme);

        themeToggleBtn.addEventListener('click', () => {
            const currentTheme = htmlElement.getAttribute('data-theme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            htmlElement.setAttribute('data-theme', newTheme);
            localStorage.setItem('mindpulse_theme', newTheme);
            updateThemeIcon(newTheme);
        });

        function updateThemeIcon(theme) {
            if (theme === 'light') {
                themeIcon.className = 'fa-solid fa-sun';
            } else {
                themeIcon.className = 'fa-solid fa-moon';
            }
        }
    }

    // 4. MOBILE NAVIGATION TOGGLE
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const navLinks = document.querySelector('.nav-links');

    if (mobileMenuBtn && navLinks) {
        mobileMenuBtn.addEventListener('click', () => {
            navLinks.classList.toggle('mobile-open');
            const icon = mobileMenuBtn.querySelector('i');
            icon.className = navLinks.classList.contains('mobile-open') ? 'fa-solid fa-xmark' : 'fa-solid fa-bars';
        });

        navLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                navLinks.classList.remove('mobile-open');
                const icon = mobileMenuBtn.querySelector('i');
                icon.className = 'fa-solid fa-bars';
            });
        });
    }

    // 5. TYPEWRITER EFFECT
    const typewriterEl = document.querySelector('.typewriter-text');
    if (typewriterEl) {
        const words = JSON.parse(typewriterEl.getAttribute('data-words'));
        let wordIndex = 0;
        let charIndex = 0;
        let isDeleting = false;

        function typeEffect() {
            const currentWord = words[wordIndex];
            if (isDeleting) {
                typewriterEl.textContent = currentWord.substring(0, charIndex - 1);
                charIndex--;
            } else {
                typewriterEl.textContent = currentWord.substring(0, charIndex + 1);
                charIndex++;
            }

            let typeSpeed = isDeleting ? 50 : 100;

            if (!isDeleting && charIndex === currentWord.length) {
                typeSpeed = 2000; // Pause at end of word
                isDeleting = true;
            } else if (isDeleting && charIndex === 0) {
                isDeleting = false;
                wordIndex = (wordIndex + 1) % words.length;
                typeSpeed = 500;
            }

            setTimeout(typeEffect, typeSpeed);
        }
        setTimeout(typeEffect, 1200);
    }

    // 6. ANIMATED COUNTERS
    const counters = document.querySelectorAll('.counter');
    let animated = false;

    window.addEventListener('scroll', () => {
        const scrollPos = window.scrollY + window.innerHeight;
        const statsSection = document.querySelector('.hero-stats');
        if (statsSection && !animated) {
            const sectionTop = statsSection.offsetTop;
            if (scrollPos > sectionTop) {
                counters.forEach(counter => {
                    const target = +counter.getAttribute('data-target');
                    let count = 0;
                    const speed = target / 30;
                    const updateCount = () => {
                        count += speed;
                        if (count < target) {
                            counter.innerText = Math.ceil(count);
                            setTimeout(updateCount, 40);
                        } else {
                            counter.innerText = target;
                        }
                    };
                    updateCount();
                });
                animated = true;
            }
        }
    });

    // 7. SELF-ASSESSMENT MULTI-STEP LOGIC & SCORING
    const assessmentForm = document.getElementById('assessment-form');
    const questionSteps = document.querySelectorAll('.question-step');
    const prevBtn = document.getElementById('prev-btn');
    const historyContainer = document.getElementById('assessment-history');
    const historyStorageKey = 'mindpulse_assessment_history';
    const nextBtn = document.getElementById('next-btn');
    const submitBtn = document.getElementById('submit-btn');
    const progressFill = document.getElementById('assessment-progress-fill');
    let currentStep = 0;

    function updateAssessmentSteps() {
        questionSteps.forEach((step, index) => {
            step.classList.toggle('active', index === currentStep);
        });
        progressFill.style.width = `${((currentStep + 1) / questionSteps.length) * 100}%`;
        prevBtn.disabled = currentStep === 0;

        if (currentStep === questionSteps.length - 1) {
            nextBtn.style.display = 'none';
            submitBtn.style.display = 'inline-flex';
        } else {
            nextBtn.style.display = 'inline-flex';
            submitBtn.style.display = 'none';
        }
    }

    function renderAssessmentHistory() {
        if (!historyContainer) return;

        let history = [];
        try {
            history = JSON.parse(localStorage.getItem(historyStorageKey) || '[]');
        } catch (error) {
            history = [];
        }

        if (!history.length) {
            historyContainer.innerHTML = '<p class="empty-history">No assessment history yet. Complete a screening to start tracking your results.</p>';
            return;
        }

        historyContainer.innerHTML = history.map(item => `
            <div class="history-item glass-card">
                <div class="history-meta">
                    <span>${item.date}</span>
                    <span class="history-score">${item.score}/40</span>
                </div>
                <div class="history-content">
                    <strong>${item.level}</strong>
                    <p>${item.insight}</p>
                </div>
            </div>
        `).join('');
    }

    function saveAssessmentHistory(entry) {
        let history = [];
        try {
            history = JSON.parse(localStorage.getItem(historyStorageKey) || '[]');
        } catch (error) {
            history = [];
        }

        history.unshift(entry);
        history = history.slice(0, 8);
        localStorage.setItem(historyStorageKey, JSON.stringify(history));
        renderAssessmentHistory();
    }

    renderAssessmentHistory();

    nextBtn.addEventListener('click', () => {
        const activeQuestion = questionSteps[currentStep];
        const selectedRadio = activeQuestion.querySelector('input[type="radio"]:checked');
        if (!selectedRadio) {
            showToast('Please select an option before proceeding.', 'error');
            return;
        }
        if (currentStep < questionSteps.length - 1) {
            currentStep++;
            updateAssessmentSteps();
        }
    });

    prevBtn.addEventListener('click', () => {
        if (currentStep > 0) {
            currentStep--;
            updateAssessmentSteps();
        }
    });

    assessmentForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const formData = new FormData(assessmentForm);
        let totalScore = 0;
        for (let value of formData.values()) {
            totalScore += parseInt(value, 10);
        }

        const maxPossibleScore = questionSteps.length * 5;
        const averageResponse = totalScore / questionSteps.length;
        const percentageScore = (totalScore / maxPossibleScore) * 100;

        assessmentForm.style.display = 'none';
        document.querySelector('.assessment-progress-bar').style.display = 'none';
        
        const resultContainer = document.getElementById('ai-result-container');
        resultContainer.classList.add('active-result');

        // Animate Score Counter & Progress Ring
        const finalScoreSpan = document.getElementById('final-score');
        finalScoreSpan.innerText = totalScore;

        const scoreRing = document.getElementById('score-ring');
        const circumference = 314; // 2 * pi * r (r=50)
        const maxScore = 100;
        const offset = circumference - (percentageScore / 100) * circumference;
        scoreRing.style.strokeDashoffset = offset;

        // Generate AI Insight based on score ranges
        const statusBadge = document.getElementById('ai-status-badge');
        const categoryTitle = document.getElementById('result-category-title');
        const insightText = document.getElementById('ai-insight-text');
        const recommendationsBox = document.querySelector('.recommendations-box');
        const recommendationsTitle = recommendationsBox.querySelector('h4');
        const recommendationsList = document.getElementById('recommendations-list');
        [...recommendationsBox.children].forEach(child => {
            if (child !== recommendationsTitle && child !== recommendationsList) {
                child.remove();
            }
        });
        recommendationsList.innerHTML = '';
        recommendationsList.style.display = 'block';

        let recommendations = [];
        let stressLevel = '';
        let expertNote = '';
        let proTips = [];
        let showEmergencySupport = false;

        if (averageResponse >= 4) {
            stressLevel = 'Low Stress Level';
            statusBadge.className = 'status-badge status-excellent';
            statusBadge.innerText = 'Low Stress';
            categoryTitle.innerText = 'Low Stress Level';
            insightText.innerText = 'Your responses suggest a generally healthy emotional state. You appear to be managing school demands with good balance, rest, and support.';
            recommendations = [
                'Dr. Andrew Weil (integrative medicine) recommends maintaining a steady sleep schedule and a simple daily routine to protect energy and emotional balance.',
                'Dr. Herbert Benson (relaxation response) suggests practicing brief breathing exercises to keep stress from building up.',
                'The American Psychological Association recommends staying connected to supportive friends, family, and school mentors to strengthen resilience.'
            ];
            proTips = [
                'Dr. Andrew Weil: Try light exercise such as walking, stretching, or dancing for 20–30 minutes a day to improve mood and reduce stress.',
                'Dr. Herbert Benson: Practice moderation in your schedule by limiting overload and taking short breaks between tasks.',
                'The American Psychological Association: Keep a healthy balance between schoolwork, rest, and social time to avoid burnout.'
            ];
        } else if (averageResponse >= 3) {
            stressLevel = 'Moderate Stress Level';
            statusBadge.className = 'status-badge status-moderate';
            statusBadge.innerText = 'Moderate Stress';
            categoryTitle.innerText = 'Moderate Stress Level';
            insightText.innerText = 'Your answers suggest that stress is present but still manageable. A few healthy coping steps can help you feel more balanced and focused.';
            recommendations = [
                'Dr. Herbert Benson recommends daily breathing practice and relaxation to reduce tension during busy weeks.',
                'The American Academy of Pediatrics encourages regular sleep, movement, and balanced meals as basic protection against school-related stress.',
                'Dr. Lisa Damour (adolescent psychologist) advises talking with a trusted adult or counselor when stress starts to affect motivation or mood.'
            ];
            proTips = [
                'Dr. Lisa Damour: Use moderation by breaking big school tasks into smaller parts instead of doing everything at once.',
                'The American Academy of Pediatrics: Include regular exercise, enough sleep, and healthy meals as part of your weekly routine.',
                'Dr. Herbert Benson: Take short calming breaks and practice slow breathing when pressure starts to rise.'
            ];
        } else {
            stressLevel = 'High Stress Level';
            statusBadge.className = 'status-badge status-attention';
            statusBadge.innerText = 'High Stress';
            categoryTitle.innerText = 'High Stress Level';
            insightText.innerText = 'Your responses suggest elevated stress, fatigue, or emotional strain. Please reach out for urgent support and consider contacting a clinic or hospital if you feel overwhelmed.';
            recommendations = [];
            proTips = [];
            showEmergencySupport = true;
            expertNote = '<div class="insight-box" style="margin-top: 1rem; border-left: 4px solid #ef4444;"><h4><i class="fa-solid fa-hospital"></i> Immediate Support</h4><p><strong>ST. MARTIN’S MISSION HOSPITAL</strong><br>Poblacion, Sablayan, Occidental Mindoro</p><p><strong>Contact Number:</strong><br>+63 916-713-1279</p><p style="margin-top: 0.7rem;"><strong>Please go to a clinic or hospital, or contact the number above, if you feel unsafe, overwhelmed, or unable to cope.</strong></p></div>';
        }

        const historyEntry = {
            date: new Date().toLocaleString(),
            score: totalScore,
            level: stressLevel,
            insight: insightText.innerText
        };

        saveAssessmentHistory(historyEntry);

        if (!showEmergencySupport) {
            recommendations.forEach(rec => {
                const li = document.createElement('li');
                li.textContent = rec;
                recommendationsList.appendChild(li);
            });
        }

        if (proTips.length > 0) {
            const proTipsBox = document.createElement('div');
            proTipsBox.className = 'insight-box';
            proTipsBox.style.marginTop = '1rem';
            proTipsBox.innerHTML = `<h4><i class="fa-solid fa-user-doctor"></i> Pro Tips from Doctors</h4><ul>${proTips.map(tip => `<li>${tip}</li>`).join('')}</ul>`;
            recommendationsList.parentNode.appendChild(proTipsBox);
        }

        if (expertNote) {
            const noteContainer = document.createElement('div');
            noteContainer.innerHTML = expertNote;
            recommendationsList.parentNode.appendChild(noteContainer);
        }

        showToast('AI Wellness Insight Generated Successfully!', 'success');
    });

    // Retake assessment handler
    document.getElementById('retake-btn').addEventListener('click', () => {
        assessmentForm.reset();
        currentStep = 0;
        assessmentForm.style.display = 'block';
        document.querySelector('.assessment-progress-bar').style.display = 'block';
        document.getElementById('ai-result-container').classList.remove('active-result');
        updateAssessmentSteps();
    });

    // 8. DAILY MOOD TRACKER & LOCAL STORAGE
    const moodBtns = document.querySelectorAll('.mood-btn');
    const moodFeedback = document.getElementById('mood-feedback');
    const moodSelect = document.getElementById('mood-select');
    const saveMoodBtn = document.getElementById('save-mood-btn');

    if (moodBtns.length && moodFeedback) {
        function updateMoodSelection(mood, quote) {
            moodBtns.forEach(btn => {
                btn.classList.toggle('active-mood', btn.getAttribute('data-mood') === mood);
            });

            if (moodSelect) {
                moodSelect.value = mood || '';
            }

            localStorage.setItem('mindpulse_daily_mood', mood);
            moodFeedback.innerHTML = `<p><strong>Reflection:</strong> "${quote}"</p>`;
        }

        function showMoodToast(message) {
            showToast(message, 'success');
        }

        const savedMood = localStorage.getItem('mindpulse_daily_mood');
        if (savedMood) {
            const savedButton = Array.from(moodBtns).find(btn => btn.getAttribute('data-mood') === savedMood);
            if (savedButton) {
                updateMoodSelection(savedMood, savedButton.getAttribute('data-quote'));
                moodFeedback.innerHTML = `<p><strong>Saved Reflection:</strong> "${savedButton.getAttribute('data-quote')}"</p>`;
            }
        }

        moodBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const mood = btn.getAttribute('data-mood');
                const quote = btn.getAttribute('data-quote');
                updateMoodSelection(mood, quote);
                showMoodToast('Mood selected and saved!');
            });
        });

        if (saveMoodBtn && moodSelect) {
            saveMoodBtn.addEventListener('click', () => {
                const mood = moodSelect.value;
                if (!mood) {
                    showToast('Please choose a mood first.', 'error');
                    return;
                }

                const selectedButton = Array.from(moodBtns).find(btn => btn.getAttribute('data-mood') === mood);
                const quote = selectedButton ? selectedButton.getAttribute('data-quote') : 'A moment to reflect on your feelings.';
                updateMoodSelection(mood, quote);
                showMoodToast('Mood saved successfully!');
            });
        }
    }

    // 9. WELLNESS TIPS GENERATOR (30+ Tips)
    const wellnessTips = {
        low: [
            "Keep your routine steady and protect your sleep so your energy stays balanced.",
            "Take a short walk or stretch after school to keep your mood calm and strong.",
            "Keep checking in with supportive friends or family to maintain healthy emotional balance."
        ],
        moderate: [
            "Break your school tasks into smaller parts so stress feels more manageable.",
            "Try a 5-minute breathing exercise or short stretch between study blocks.",
            "Use moderation by setting limits on late-night work and giving yourself rest breaks."
        ],
        high: [
            "Slow down and make rest a priority before stress gets heavier.",
            "Talk to a trusted adult, school counselor, or family member when pressure feels overwhelming.",
            "Try gentle movement like walking or stretching and reduce extra pressure for a few days."
        ]
    };

    const generateTipBtn = document.getElementById('generate-tip-btn');
    const dailyTipDisplay = document.getElementById('daily-tip-display');

    function updateDailyTip(resultType) {
        const tips = wellnessTips[resultType] || wellnessTips.moderate;
        const randomIndex = Math.floor(Math.random() * tips.length);
        dailyTipDisplay.innerHTML = `<strong>${resultType === 'high' ? 'High-stress tip' : resultType === 'low' ? 'Low-stress tip' : 'Moderate-stress tip'}:</strong> ${tips[randomIndex]}`;
    }

    generateTipBtn.addEventListener('click', () => {
        const resultType = (document.getElementById('ai-status-badge').textContent.toLowerCase().includes('high') ? 'high' : document.getElementById('ai-status-badge').textContent.toLowerCase().includes('low') ? 'low' : 'moderate');
        updateDailyTip(resultType);
        showToast('A personalized wellness tip was generated!', 'success');
    });

    // 10. EXPANDABLE RESOURCES & FAQ ACCORDIONS
    const resourceCards = document.querySelectorAll('.resource-card');
    resourceCards.forEach(card => {
        const titleBar = card.querySelector('.res-title');
        titleBar.addEventListener('click', () => {
            card.classList.toggle('active');
        });
    });

    const faqItems = document.querySelectorAll('.faq-item');
    faqItems.forEach(item => {
        const questionBar = item.querySelector('.faq-question');
        questionBar.addEventListener('click', () => {
            faqItems.forEach(other => {
                if (other !== item) other.classList.remove('active');
            });
            item.classList.toggle('active');
        });
    });

    // 11. WELLNESS CHECKLIST LOCAL STORAGE
    const checklistContainer = document.querySelector('.checklist-items');
    const checklistDateLabel = document.getElementById('checklist-date-label');
    const checklistTemplates = [
        [
            'Drink at least 8 glasses of water',
            'Take a 10-minute walk or stretch',
            'Eat a balanced breakfast or meal',
            'Spend 5 minutes breathing slowly and calmly'
        ],
        [
            'Get 7 to 8 hours of restful sleep',
            'Put your phone away for 20 minutes while studying',
            'Do one small productive task before noon',
            'Take a short break between study sessions'
        ],
        [
            'Practice 5 minutes of meditation or reflection',
            'Talk kindly to yourself today',
            'Eat a nutritious lunch and drink water',
            'Take a brief walk outside if possible'
        ],
        [
            'Connect positively with a friend or family member',
            'Write down one thing you are grateful for',
            'Keep your desk or space tidy for a calmer mind',
            'Avoid overloading yourself with extra tasks'
        ],
        [
            'Take a scheduled break from social media',
            'Finish one important school task before relaxing',
            'Stretch your body and loosen your shoulders',
            'Pause for 3 deep breaths when you feel stressed'
        ],
        [
            'Enjoy a healthy snack and stay hydrated',
            'Spend some time doing something fun or creative',
            'Say no to one unnecessary pressure today',
            'Rest without feeling guilty for a little while'
        ],
        [
            'Review your week and set one simple goal',
            'Get ready for the week ahead with a calm plan',
            'Check in with someone you trust',
            'End the day by reflecting on one good moment'
        ]
    ];

    function getChecklistDateKey() {
        const today = new Date();
        return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    }

    function renderDailyChecklist() {
        if (!checklistContainer) return;

        const dateKey = getChecklistDateKey();
        const dayIndex = new Date().getDay();
        const items = checklistTemplates[dayIndex] || checklistTemplates[0];

        checklistContainer.innerHTML = '';
        items.forEach((itemText, index) => {
            const itemId = `mindpulse_chk_${dateKey}_${index}`;
            const savedState = localStorage.getItem(itemId);
            const li = document.createElement('li');
            li.innerHTML = `<label><input type="checkbox" class="wellness-chk" data-id="${itemId}" ${savedState === 'true' ? 'checked' : ''}> ${itemText}</label>`;
            checklistContainer.appendChild(li);
        });

        if (checklistDateLabel) {
            const today = new Date();
            checklistDateLabel.textContent = `Today: ${today.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}`;
        }

        checklistContainer.querySelectorAll('.wellness-chk').forEach(chk => {
            chk.addEventListener('change', () => {
                localStorage.setItem(chk.getAttribute('data-id'), chk.checked);
                showToast('Checklist updated!', 'success');
            });
        });
    }

    renderDailyChecklist();

    // Toast Notification Function
    function showToast(message, type = 'success') {
        const container = document.getElementById('toast-container');
        const toast = document.createElement('div');
        toast.className = 'toast';
        
        let iconClass = type === 'success' ? 'fa-solid fa-circle-check' : 'fa-solid fa-circle-exclamation';
        if(type === 'error') iconClass = 'fa-solid fa-triangle-exclamation';

        toast.innerHTML = `<i class="${iconClass}" style="color: ${type === 'success' ? '#22c55e' : '#ef4444'}"></i> <span>${message}</span>`;
        container.appendChild(toast);

        setTimeout(() => {
            toast.remove();
        }, 3000);
    }

});