// ===== Plannificateur Maison - Full Application =====

class PlannificateurMaison {
    constructor() {
        this.currentSection = 'home';
        this.currentAdminTab = 'members';
        this.currentAppointmentTab = 'upcoming';
        
        // Data storage
        this.members = this.loadStoredData('members', []);
        this.stores = this.loadStoredData('stores', []);
        this.meals = this.loadStoredData('meals', []);
        this.appointments = this.loadStoredData('appointments', []);
        this.medicationOrders = this.loadStoredData('medicationOrders', []);
        this.houseTasks = this.loadStoredData('houseTasks', []);
        this.distribution = this.loadStoredData('taskDistribution', null);
        if (!this.isValidDistribution(this.distribution)) {
            if (this.distribution !== null) {
                localStorage.removeItem('taskDistribution');
            }
            this.distribution = null;
        }
        this.foods = this.loadStoredData('foods', []);
        const storedRituals = this.loadStoredData('rituals', null);
        this.rituals = (storedRituals && typeof storedRituals === 'object' && !Array.isArray(storedRituals))
            ? { morning: storedRituals.morning || {}, evening: storedRituals.evening || {} }
            : { morning: {}, evening: {} };
        this.leisures = this.loadStoredData('leisures', []);
        const storedFamilySettings = this.loadStoredData('familySettings', null);
        this.familySettings = (storedFamilySettings && typeof storedFamilySettings === 'object' && !Array.isArray(storedFamilySettings))
            ? storedFamilySettings
            : { lunchTime: '12:00', dinnerTime: '19:00', prepDuration: 30, mealDuration: 30 };
        if (!this.loadStoredData('mealDurationMigrated', false)) {
            if (parseInt(this.familySettings.mealDuration, 10) === 60) {
                this.familySettings.mealDuration = 30;
                localStorage.setItem('familySettings', JSON.stringify(this.familySettings));
            }
            localStorage.setItem('mealDurationMigrated', 'true');
        }
        const storedMenuPlan = this.loadStoredData('menuPlan', null);
        const hasStoredMenuPlan = storedMenuPlan && Array.isArray(storedMenuPlan.dejeuner) && Array.isArray(storedMenuPlan.diner);
        this.menuPlan = hasStoredMenuPlan ? {
            petitDejeuner: Array.isArray(storedMenuPlan.petitDejeuner) ? storedMenuPlan.petitDejeuner : Array(7).fill(''),
            dejeuner: storedMenuPlan.dejeuner,
            gouter: Array.isArray(storedMenuPlan.gouter) ? storedMenuPlan.gouter : Array(7).fill(''),
            diner: storedMenuPlan.diner
        } : { petitDejeuner: Array(7).fill(''), dejeuner: Array(7).fill(''), gouter: Array(7).fill(''), diner: Array(7).fill('') };
        this.menuSlots = ['petitDejeuner', 'dejeuner', 'gouter', 'diner'];
        this.menuAgendaSlots = ['petitDejeuner', 'dejeuner', 'diner', 'gouter'];
        this.sharedMenuSlots = ['dejeuner', 'diner'];
        this.personalMenuSlots = ['petitDejeuner', 'gouter'];
        this.menuSlotLabels = { petitDejeuner: 'Petit-déjeuner', dejeuner: 'Déjeuner', gouter: 'Goûter', diner: 'Dîner' };
        this.menuSlotIcons = { petitDejeuner: '🌅', dejeuner: '🌞', gouter: '🍎', diner: '🌙' };
        const storedGeneratedMeals = this.loadStoredData('menuGeneratedMeals', null);
        this.menuGeneratedMeals = (storedGeneratedMeals && typeof storedGeneratedMeals === 'object' && !Array.isArray(storedGeneratedMeals))
            ? storedGeneratedMeals
            : {};
        const storedPersonalTitles = this.loadStoredData('menuPersonalTitles', null);
        this.menuPersonalTitles = (storedPersonalTitles && typeof storedPersonalTitles === 'object' && !Array.isArray(storedPersonalTitles))
            ? storedPersonalTitles
            : {};
        const storedPersonalMeals = this.loadStoredData('menuPersonalMeals', null);
        this.menuPersonalMeals = (storedPersonalMeals && typeof storedPersonalMeals === 'object' && !Array.isArray(storedPersonalMeals))
            ? storedPersonalMeals
            : {};
        const storedInitialProposals = this.loadStoredData('menuInitialProposals', null);
        this.menuInitialProposals = (storedInitialProposals && typeof storedInitialProposals === 'object' && !Array.isArray(storedInitialProposals))
            ? storedInitialProposals
            : {};
        const storedPersonalInitialProposals = this.loadStoredData('menuPersonalInitialProposals', null);
        this.menuPersonalInitialProposals = (storedPersonalInitialProposals && typeof storedPersonalInitialProposals === 'object' && !Array.isArray(storedPersonalInitialProposals))
            ? storedPersonalInitialProposals
            : {};
        const storedMenuRatings = this.loadStoredData('menuRatings', null);
        this.menuRatings = (storedMenuRatings && typeof storedMenuRatings === 'object' && !Array.isArray(storedMenuRatings))
            ? storedMenuRatings
            : {};
        const storedMenuRatingHistory = this.loadStoredData('menuRatingHistory', null);
        this.menuRatingHistory = (storedMenuRatingHistory && typeof storedMenuRatingHistory === 'object' && !Array.isArray(storedMenuRatingHistory))
            ? storedMenuRatingHistory
            : {};
        const storedManualMenuSelections = this.loadStoredData('manualMenuSelections', null);
        this.manualMenuSelections = {
            shared: this.normalizeManualMenuSelections(storedManualMenuSelections?.shared),
            personal: this.normalizeManualMenuSelections(storedManualMenuSelections?.personal)
        };
        this.currentMenuTab = 'menuAgenda';
        this.currentMenuMealSlot = 'petitDejeuner';
        this.agendaSeed = parseInt(this.loadStoredData('agendaSeed', 0), 10) || 0;
        const storedImportedShopping = this.loadStoredData('importedShopping', null);
        this.importedShopping = (storedImportedShopping && Array.isArray(storedImportedShopping.groups))
            ? storedImportedShopping
            : null;
        const storedMenuAiRules = this.loadStoredData('menuAiRules', null);
        const defaultMenuAiRules = { season: 'auto', diet: '', allergies: '', prompt: '', slotDiets: { dejeuner: 'any', diner: 'any' } };
        this.menuAiRules = (storedMenuAiRules && typeof storedMenuAiRules === 'object' && !Array.isArray(storedMenuAiRules))
            ? { ...defaultMenuAiRules, ...storedMenuAiRules }
            : defaultMenuAiRules;
        const storedSlotDiets = this.menuAiRules.slotDiets && typeof this.menuAiRules.slotDiets === 'object' ? this.menuAiRules.slotDiets : {};
        this.menuAiRules.slotDiets = {
            dejeuner: ['any', 'meat', 'vegetarian'].includes(storedSlotDiets.dejeuner) ? storedSlotDiets.dejeuner : 'any',
            diner: ['any', 'meat', 'vegetarian'].includes(storedSlotDiets.diner) ? storedSlotDiets.diner : 'any'
        };

        // Comptes : multi-comptes
        this.accounts = ['Compte commun', 'Compte Baptiste', 'Compte Lucie', 'LDD Baptiste', 'LDD Lucie', 'Livret A Baptiste', 'Livret A Lucie', 'Livret A Sacha', 'Assurance Vie Baptiste', 'Assurance Vie Lucie'];
        this.accountCategories = ['Salaire', 'Loyer', 'Imp\u00f4ts', 'Alimentation', 'Sant\u00e9/m\u00e9decine', 'Habitation', 'Transports', 'Frais Voiture', 'D\u00e9penses personnelles', 'Animal Domestique', 'Banque', 'D\u00e9bit Diff\u00e9r\u00e9', 'Voyage', 'Dettes', 'Remboursement', 'Epargnes', 'Dons', '\u00c0 cat\u00e9goriser'];
        this.accountCategoryIcons = {
            'Alimentation': 'fa-cart-shopping',
            'Sant\u00e9/m\u00e9decine': 'fa-briefcase-medical',
            'Habitation': 'fa-house',
            'Transports': 'fa-car',
            'Frais Voiture': 'fa-gas-pump',
            'D\u00e9penses personnelles': 'fa-bag-shopping',
            'Animal Domestique': 'fa-paw',
            'Banque': 'fa-building-columns',
            'D\u00e9bit Diff\u00e9r\u00e9': 'fa-credit-card',
            'Voyage': 'fa-plane',
            'Dettes': 'fa-hand-holding-dollar',
            'Remboursement': 'fa-money-bill-transfer',
            'Salaire': 'fa-money-check-dollar',
            'Loyer': 'fa-house-circle-check',
            'Imp\u00f4ts': 'fa-landmark-flag',
            '\u00c0 cat\u00e9goriser': 'fa-inbox',
            'Epargnes': 'fa-piggy-bank',
            'Dons': 'fa-hand-holding-heart',
            'Virements': 'fa-arrow-right-arrow-left'
        };
        this.accountEntries = this.migrateAccountEntries(this.loadStoredData('accountEntries', []));
        this.accountBaseBalances = this.migrateAccountBaseBalances();
        this.currentAccount = this.accounts[0];
        this.currentAccountsTab = 'accountDetails';
        this.accountBalanceEditMode = false;
        const nowForAccounts = new Date();
        this.currentRecapMonth = `${nowForAccounts.getFullYear()}-${String(nowForAccounts.getMonth() + 1).padStart(2, '0')}`;
        this.currentRecapYear = 'all';
        this.currentRecapAccount = 'all';
        this.currentStatsMonth = `${nowForAccounts.getFullYear()}-${String(nowForAccounts.getMonth() + 1).padStart(2, '0')}`;
        this.currentStatsAccount = 'all';
        this.accountEntryFilters = { year: 'all', month: 'all', type: 'all', category: 'all' };
        // Inflation moyenne de référence (%/an, France ≈ 10 dernières années) pour les prévisions
        this.inflationRate = 2;
        this.csvImportRawText = '';
        this.csvImportEntries = [];
        this.monthNames = ['Janvier', 'F\u00e9vrier', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Ao\u00fbt', 'Septembre', 'Octobre', 'Novembre', 'D\u00e9cembre'];
        
        // Food stock constants
        this.foodTypes = ['Fruits', 'L\u00e9gumes', 'F\u00e9culents', 'L\u00e9gumes secs', 'Produits laitiers', 'Viandes', 'Poissons', 'Mati\u00e8res grasses', '\u00c9piceries sucr\u00e9es', '\u00c9piceries sal\u00e9es', 'Soda', 'Alcool', 'Restes'];
        
        // Shopping list categories for the menus section
        this.shoppingCategories = [
            { name: 'Fruits', icon: '\ud83c\udf4e', color: '#e74c3c', keywords: ['pomme', 'poire', 'banane', 'orange', 'mandarine', 'cl\u00e9mentine', 'citron', 'raisin', 'fraise', 'framboise', 'myrtille', 'cerise', 'p\u00eache', 'nectarine', 'abricot', 'prune', 'melon', 'past\u00e8que', 'ananas', 'mangue', 'kiwi', 'fruit', 'compote', 'avocat', 'grenade', 'litchi', 'passion', 'rhubarbe'] },
            { name: 'L\u00e9gumes', icon: '\ud83e\udd55', color: '#27ae60', keywords: ['l\u00e9gume', 'tomate', 'carotte', 'poireau', 'oignon', '\u00e9chalote', 'ail', 'salade', 'laitue', 'endive', '\u00e9pinard', 'courgette', 'aubergine', 'poivron', 'concombre', 'cornichon', 'c\u00e9leri', 'chou', 'champignon', 'brocoli', 'haricot vert', 'petit pois', 'betterave', 'radis', 'navet', 'asperge', 'artichaut', 'fenouil', 'potiron', 'potimarron', 'courge', 'butternut', 'roquette', 'persil', 'basilic', 'ciboulette', 'coriandre', 'menthe', 'herbe', 'salade verte'] },
            { name: 'Viandes', icon: '\ud83e\udd69', color: '#c0392b', keywords: ['viande', 'poulet', 'boeuf', 'b\u0153uf', 'veau', 'porc', 'agneau', 'mouton', 'dinde', 'jambon', 'lardon', 'saucisse', 'merguez', 'steak', 'hach\u00e9', 'escalope', 'c\u00f4telette', 'chorizo', 'bacon', 'kefta', 'rago\u00fbt', 'c\u00f4te de'] },
            { name: 'Poissons', icon: '\ud83d\udc1f', color: '#2980b9', keywords: ['poisson', 'saumon', 'thon', 'cabillaud', 'truite', 'sardine', 'maquereau', 'crevette', 'moule', 'calamar', 'surimi', 'lotte', 'dorade', 'colin', 'anchois', 'fruits de mer', 'gambas', 'tilapia', 'lieu'] },
            { name: 'Produits laitiers', icon: '\ud83e\udd5b', color: '#f39c12', keywords: ['lait', 'beurre', 'yaourt', 'yogourt', 'fromage', 'gruy\u00e8re', 'emmental', 'mozzarella', 'ch\u00e8vre', 'cr\u00e8me', 'mascarpone', 'ricotta', 'feta', 'comt\u00e9', 'cantal', 'roquefort', 'parmesan', 'morbier', 'reblochon', 'gorgonzola', 'cr\u00e8me fra\u00eeche', 'fromage blanc', 'petit-suisse', 'skyr', 'oeuf'] },
            { name: 'F\u00e9culents', icon: '\ud83c\udf5d', color: '#8e44ad', keywords: ['p\u00e2tes', 'p\u00e2te', 'pate', 'riz', 'semoule', 'couscous', 'boulgour', 'quinoa', 'farine', 'pain', 'baguette', 'brioche', 'pomme de terre', 'pommes de terre', 'patate', 'gnocchi', 'polenta', 'nouille', 'ramen', 'lasagne', 'lasagnes', 'tortilla', 'ma\u00efs', 'avoine', 'flocons', 'c\u00e9r\u00e9ale', 'muesli', 'galette', 'frites'] },
            { name: 'L\u00e9gumes secs', icon: '\ud83e\uded2', color: '#6d4c41', keywords: ['lentille', 'pois chiche', 'haricot blanc', 'haricot rouge', 'haricot noir', 'pois cass\u00e9', 'flageolet', 'f\u00e8ve', 'soja', 'dahl'] },
            { name: 'Mati\u00e8res grasses', icon: '\ud83e\udfc8', color: '#f1c40f', keywords: ['huile', 'margarine', 'graisse', 'mayonnaise', 'saindoux', 'vinaigrette'] },
            { name: '\u00c9piceries sucr\u00e9es', icon: '\ud83c\udf6b', color: '#d35400', keywords: ['sucre', 'miel', 'confiture', 'chocolat', 'vanille', 'sirop', 'cassonade', 'sirop d\u00e9rable', 'p\u00e2te \u00e0 tartiner', 'chocapic', 'biscuit'] },
            { name: '\u00c9piceries sal\u00e9es', icon: '\ud83e\uddc2', color: '#16a085', keywords: ['sel', 'poivre', 'vinaigre', '\u00e9pice', 'thym', 'laurier', 'origan', 'curcuma', 'paprika', 'cumin', 'cannelle', 'muscade', 'moutarde', 'ketchup', 'bouillon', 'cube', 'sauce', 'levure', 'olive', 'c\u00e2pre', 'soja', 'amande', 'chia', 'noix', 'noisette', 'graine de lin', 'graine de courge'] },
            { name: 'Autres', icon: '\ud83d\uded2', color: '#7f8c8d', keywords: [] }
        ];
        this.shoppingCategoryOrder = ['Fruits', 'L\u00e9gumes', 'Viandes', 'Poissons', 'Produits laitiers', 'F\u00e9culents', 'L\u00e9gumes secs', 'Mati\u00e8res grasses', '\u00c9piceries sucr\u00e9es', '\u00c9piceries sal\u00e9es', 'Autres'];
        this.menuDayIcons = ['\ud83c\udf16', '\u26a1', '\ud83c\udf1e', '\ud83c\udfaf', '\ud83c\udf89', '\ud83c\udfaa', '\ud83d\ude4c'];
        this.storageLocations = ['R\u00e9frig\u00e9rateur', 'Cong\u00e9lateur', 'Placard'];
        this.storageIcons = {
            'R\u00e9frig\u00e9rateur': 'fa-temperature-arrow-down',
            'Cong\u00e9lateur': 'fa-snowflake',
            'Placard': 'fa-warehouse'
        };
        this.stockFilters = { search: '', type: '', storage: '', expiry: 'all' };
        
        // Current editing item
        this.currentEditIndex = null;
        this.currentEditType = null;
        this.editingRitual = null;
        this.editingLeisureIndex = null;
        
        // Days of week
        this.daysOfWeek = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
        this.statusOptions = ['Sur site', 'Télétravail', 'École', 'École/Cantine', 'École/Garderie', 'École/Cantine/Garderie', 'En congés', 'En sortie', 'En vacances'];

        // Agenda : horaires de journée type (minutes depuis minuit)
        this.schoolSchedule = [{ start: 510, end: 690 }, { start: 810, end: 990 }];
        this.cantineSchedule = [{ start: 690, end: 810 }];
        this.garderieSchedule = [{ start: 990, end: 1110 }];
        this.remoteWorkSchedule = [{ start: 540, end: 720 }, { start: 840, end: 1080 }];
        this.onSiteWorkSchedule = [{ start: 540, end: 720 }, { start: 840, end: 1050 }];
        this.schoolTravelMinutes = 10;
        this.onSiteTravelMinutes = 30;
        this.garderieEscortMinutes = 20;
        this.dayStart = 420;
        this.defaultBedtime = 1230;

        // Agenda : état courant
        this.currentAgendaDay = 0;
        this.currentAgendaPerson = 0;
        this.ritualKindLabels = { morning: 'Rituel du matin', evening: 'Rituel du soir' };

        // House tasks options
        this.currentTaskTab = 'task-list';
        this.recurrenceLabels = {
            quotidienne: 'Tous les jours',
            bihebdomadaire: '2 fois par semaine',
            hebdomadaire: 'Une fois par semaine',
            bimensuelle: 'Toutes les 2 semaines',
            mensuelle: 'Une fois par mois'
        };
        this.priorityLabels = { 1: 'Basse', 2: 'Moyenne', 3: 'Haute' };
        
        // Months
        this.months = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
        this.monthNumbers = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
        
        // Reminder options
        this.reminderOptions = [1, 2, 3, 4];
        
        this.init();
    }
    
    isValidDistribution(d) {
        return !!(d && Array.isArray(d.days) && d.days.length > 0 && d.days.every(day =>
            day && typeof day === 'object' &&
            typeof day.dayIndex === 'number' &&
            typeof day.dayName === 'string' &&
            Array.isArray(day.entries) &&
            Array.isArray(day.unassigned) &&
            day.entries.every(entry =>
                entry && typeof entry === 'object' &&
                entry.member && typeof entry.member === 'object' &&
                typeof entry.remaining === 'number' &&
                Array.isArray(entry.assigned)
            )
        ));
    }

    loadStoredData(key, fallback) {
        try {
            const value = JSON.parse(localStorage.getItem(key));
            if (value === null || value === undefined) return fallback;
            if (Array.isArray(fallback) && !Array.isArray(value)) return fallback;
            return value;
        } catch (e) {
            console.warn(`Donn\u00e9es locales illisibles pour \u00ab ${key} \u00bb, elles ont \u00e9t\u00e9 r\u00e9initialis\u00e9es.`);
            localStorage.removeItem(key);
            return fallback;
        }
    }
    
    normalizeManualMenuSelections(selections) {
        const normalized = {};
        if (!selections || typeof selections !== 'object' || Array.isArray(selections)) return normalized;
        Object.entries(selections).forEach(([key, selection]) => {
            if (typeof selection === 'string' && selection) {
                normalized[key] = { title: selection, meal: null };
            } else if (selection && typeof selection.title === 'string' && selection.title) {
                normalized[key] = {
                    title: selection.title,
                    meal: selection.meal && typeof selection.meal === 'object' ? selection.meal : null
                };
            }
        });
        return normalized;
    }

    ensureManualMenuSelections() {
        if (!this.manualMenuSelections) this.manualMenuSelections = { shared: {}, personal: {} };
        if (!this.manualMenuSelections.shared) this.manualMenuSelections.shared = {};
        if (!this.manualMenuSelections.personal) this.manualMenuSelections.personal = {};
        return this.manualMenuSelections;
    }

    init() {
        this.importMarkdownMenuRecipes();
        this.setupEventListeners();
        this.showSection(this.currentSection);
        this.renderAllAdminData();
        this.renderTasks();
        this.renderDistribution();
        this.renderStock();
        this.initializeAppointmentForms();
        this.updateHomeStats();
        
        // Set current date for calendar
        this.currentCalendarDate = new Date();
    }
    
    updateHomeStats() {
        let taskCount = 0;
        if (this.isValidDistribution(this.distribution)) {
            taskCount = this.distribution.days.reduce((sum, day) =>
                sum + day.entries.reduce((s, entry) =>
                    s + entry.assigned.filter(t => !t.done).length, 0), 0);
        } else {
            taskCount = this.houseTasks.length;
        }
        
        const now = new Date();
        const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
        const appointmentCount = this.appointments.filter(a => a.date === todayStr).length;
        
        const menuCount = this.menuSlots.flatMap(slot => this.menuPlan[slot] || []).filter(Boolean).length + Object.keys(this.menuPersonalTitles).length;
        
        const statTasks = document.getElementById('statTasks');
        const statAppointments = document.getElementById('statAppointments');
        const statMenus = document.getElementById('statMenus');
        if (statTasks) statTasks.textContent = taskCount;
        if (statAppointments) statAppointments.textContent = appointmentCount;
        if (statMenus) statMenus.textContent = menuCount;
    }
    
    setupEventListeners() {
        // Navigation buttons
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.showSection(btn.dataset.section);
            });
        });
        
        // Feature cards on home page
        document.querySelectorAll('.feature-card').forEach(card => {
            card.addEventListener('click', (e) => {
                if (!e.target.closest('button')) {
                    const section = card.dataset.section;
                    if (section) {
                        this.showSection(section);
                    }
                }
            });
        });
        
        // Admin tab buttons
        document.querySelectorAll('.admin-tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.switchAdminTab(btn.dataset.tab);
            });
        });
        
        // Add buttons
        document.getElementById('addMemberBtn')?.addEventListener('click', () => {
            this.openMemberForm();
        });
        
        document.getElementById('addStoreBtn')?.addEventListener('click', () => {
            this.openStoreForm();
        });
        
        document.getElementById('addMealBtn')?.addEventListener('click', () => {
            this.openMealForm();
        });

        document.getElementById('addRitualTaskBtn')?.addEventListener('click', () => {
            this.openRitualForm();
        });

        document.getElementById('addLeisureBtn')?.addEventListener('click', () => {
            this.openLeisureForm();
        });
        
        // Form overlay close
        document.querySelectorAll('.form-close').forEach(btn => {
            btn.addEventListener('click', () => {
                this.closeAllForms();
            });
        });
        
        // Close form when clicking outside
        document.querySelectorAll('.form-overlay').forEach(overlay => {
            overlay.addEventListener('click', (e) => {
                if (e.target === overlay) {
                    this.closeAllForms();
                }
            });
        });
        
        // Birthday date change - auto calculate age
        document.getElementById('memberBirthday')?.addEventListener('change', (e) => {
            this.calculateAgeFromBirthday(e.target.value);
        });
        
        // Appointment tabs
        document.querySelectorAll('.appointment-tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.switchAppointmentTab(btn.dataset.tab);
            });
        });
        
        // Add appointment buttons
        document.getElementById('addAppointmentBtn')?.addEventListener('click', () => {
            this.openAppointmentForm();
        });
        
        document.getElementById('addScheduledAppointmentBtn')?.addEventListener('click', () => {
            this.openScheduledAppointmentForm();
        });
        
        document.getElementById('addMedicationOrderBtn')?.addEventListener('click', () => {
            this.openMedicationOrderForm();
        });
        
        // Stock section
        document.getElementById('addFoodBtn')?.addEventListener('click', () => {
            this.openFoodForm();
        });
        
        document.getElementById('exportStockBtn')?.addEventListener('click', () => {
            this.exportStockToCsv();
        });
        
        // Comptes section
        document.getElementById('accountsTabs')?.addEventListener('click', (e) => {
            const btn = e.target.closest('.accounts-tab-btn');
            if (btn) {
                this.switchAccountsTab(btn.dataset.tab);
            }
        });
        document.getElementById('addAccountEntryBtn')?.addEventListener('click', () => {
            this.openAccountEntryForm();
        });
        document.getElementById('editAccountBalanceBtn')?.addEventListener('click', () => {
            this.accountBalanceEditMode = true;
            this.renderAccountDetails();
        });
        document.getElementById('accountEntryType')?.addEventListener('change', () => {
            this.updateAccountEntryFormVisibility();
        });
        document.getElementById('accountEntryAccount')?.addEventListener('change', () => {
            this.updateAccountEntryToAccountOptions();
        });
        document.getElementById('accountRecapMonth')?.addEventListener('change', (e) => {
            this.currentRecapMonth = e.target.value;
            this.renderAccountsRecap();
        });
        document.getElementById('accountRecapAccount')?.addEventListener('change', (e) => {
            this.currentRecapAccount = e.target.value;
            this.renderAccountsRecap();
        });
        document.getElementById('accountStatsAccount')?.addEventListener('change', (e) => {
            this.currentStatsAccount = e.target.value;
            this.renderAccountStats();
        });
        document.getElementById('accountStatsMonth')?.addEventListener('change', (e) => {
            this.currentStatsMonth = e.target.value;
            this.renderAccountStats();
        });
        document.getElementById('accountRecapYear')?.addEventListener('change', (e) => {
            this.currentRecapYear = e.target.value;
            if (this.currentRecapMonth !== 'all' && !this.currentRecapMonth.startsWith(this.currentRecapYear)) {
                this.currentRecapMonth = 'all';
            }
            this.renderAccountsRecap();
        });
        document.getElementById('accountFilterYear')?.addEventListener('change', (e) => {
            this.accountEntryFilters.year = e.target.value;
            this.renderAccountDetails();
        });
        document.getElementById('accountFilterMonth')?.addEventListener('change', (e) => {
            this.accountEntryFilters.month = e.target.value;
            this.renderAccountDetails();
        });
        document.getElementById('accountFilterType')?.addEventListener('change', (e) => {
            this.accountEntryFilters.type = e.target.value;
            this.renderAccountDetails();
        });
        document.getElementById('resetAccountFilters')?.addEventListener('click', () => {
            this.accountEntryFilters = { year: 'all', month: 'all', type: 'all', category: 'all' };
            this.renderAccountDetails();
        });
        document.getElementById('accountFilterCategory')?.addEventListener('change', (e) => {
            this.accountEntryFilters.category = e.target.value;
            this.renderAccountDetails();
        });
        document.getElementById('importStatementBtn')?.addEventListener('click', () => {
            this.openCsvImport();
        });
        document.getElementById('csvImportFile')?.addEventListener('change', (e) => {
            this.handleCsvImportFile(e.target);
        });
        document.getElementById('csvImportYear')?.addEventListener('change', () => {
            if (this.csvImportRawText) {
                this.buildCsvImportPreview();
            }
        });
        document.getElementById('csvImportCategory')?.addEventListener('change', () => {
            if (this.csvImportRawText) {
                this.buildCsvImportPreview();
            }
        });
        document.getElementById('deleteAllEntriesBtn')?.addEventListener('click', () => {
            this.deleteAccountEntriesFiltered();
        });

        // Menus section
        document.querySelectorAll('.menu-tab-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.switchMenuTab(btn.dataset.tab);
            });
        });
        document.getElementById('printMenuBtn')?.addEventListener('click', () => {
            this.printMenus();
        });
        document.getElementById('importMenusBtn')?.addEventListener('click', () => {
            document.getElementById('importMenusFile')?.click();
        });
        document.getElementById('importMenusFile')?.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                this.importMenusFromMarkdown(file);
            }
            e.target.value = '';
        });
        document.getElementById('generateMenusBtn')?.addEventListener('click', () => {
            this.generateMenusLocally();
        });
        document.getElementById('clearMenusBtn')?.addEventListener('click', () => {
            this.clearMenus();
        });
        document.getElementById('addGeneratedMealsBtn')?.addEventListener('click', () => {
            this.addGeneratedMealsToLibrary();
        });
        ['menuAiSeason', 'menuAiDiet', 'menuAiAllergies', 'menuAiDejeunerDiet', 'menuAiDinerDiet', 'menuAiPrompt'].forEach(id => {
            const element = document.getElementById(id);
            element?.addEventListener('change', () => this.saveMenuAiRules());
            element?.addEventListener('input', () => this.saveMenuAiRules());
        });
        
        document.getElementById('stockSearch')?.addEventListener('input', (e) => {
            this.stockFilters.search = e.target.value.toLowerCase();
            this.renderStock();
        });
        
        document.getElementById('stockFilterType')?.addEventListener('change', (e) => {
            this.stockFilters.type = e.target.value;
            this.renderStock();
        });
        
        document.getElementById('stockFilterStorage')?.addEventListener('change', (e) => {
            this.stockFilters.storage = e.target.value;
            this.renderStock();
        });
        
        document.getElementById('stockFilterExpiry')?.addEventListener('change', (e) => {
            this.stockFilters.expiry = e.target.value;
            this.renderStock();
        });
        
        document.getElementById('resetStockFilters')?.addEventListener('click', () => {
            this.stockFilters = { search: '', type: '', storage: '', expiry: 'all' };
            document.getElementById('stockSearch').value = '';
            document.getElementById('stockFilterType').value = '';
            document.getElementById('stockFilterStorage').value = '';
            document.getElementById('stockFilterExpiry').value = 'all';
            this.renderStock();
        });
        
        // Calendar navigation
        document.getElementById('prevMonth')?.addEventListener('click', () => {
            this.navigateCalendar(-1);
        });
        
        document.getElementById('nextMonth')?.addEventListener('click', () => {
            this.navigateCalendar(1);
        });

        document.getElementById('exportCalendarPdfBtn')?.addEventListener('click', () => {
            this.exportCalendarPdf();
        });
        
        // House task tabs
        document.querySelectorAll('.task-tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.switchTaskTab(btn.dataset.tab);
            });
        });

        // Add task button
        document.getElementById('addTaskBtn')?.addEventListener('click', () => {
            this.openTaskForm();
        });

        // Distribute tasks button
        document.getElementById('distributeTasksBtn')?.addEventListener('click', () => {
            this.generateDistribution();
        });

        // Print planning button
        document.getElementById('printPlanningBtn')?.addEventListener('click', () => {
            this.printPlanning();
        });

        document.getElementById('exportTasksWeeklyPdfBtn')?.addEventListener('click', () => {
            this.exportTasksWeeklyPdf();
        });

        document.getElementById('exportAgendaPdfBtn')?.addEventListener('click', () => {
            this.exportAgendaDayPdf();
        });

        // Calendar view toggle
        document.getElementById('calendarViewToggle')?.addEventListener('change', (e) => {
            if (e.target.checked) {
                this.switchAppointmentTab('calendar');
            } else {
                this.switchAppointmentTab('upcoming');
            }
        });

        ['shareMember', 'shareDay', 'shareMonth'].forEach(id => {
            document.getElementById(id)?.addEventListener('change', () => this.renderSharePreview());
        });
        document.getElementById('generateShareBtn')?.addEventListener('click', () => this.renderSharePreview());
        document.getElementById('nativeShareBtn')?.addEventListener('click', () => this.shareNative());
        document.getElementById('whatsappShareBtn')?.addEventListener('click', () => this.shareWhatsApp());
        document.getElementById('copyShareBtn')?.addEventListener('click', () => this.copyShareText());
    }
    
    showSection(section) {
        // Garde-fou : ne rien changer si la section n'existe pas dans le HTML
        if (!document.getElementById(section)) {
            return;
        }
        
        // Update current section
        this.currentSection = section;
        
        // Update nav buttons
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.section === section);
        });
        
        // Show/hide sections
        document.querySelectorAll('.section').forEach(s => {
            s.classList.toggle('active', s.id === section);
        });
        
        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });
        
        // If switching to admin, ensure members tab is active
        if (section === 'admin') {
            this.switchAdminTab(this.currentAdminTab);
        }
        
        // If switching to appointments, ensure upcoming tab is active
        if (section === 'appointments') {
            this.switchAppointmentTab('upcoming');
        }


        // If switching to tasks, ensure tasks tab is active and content rendered
        if (section === 'tasks') {
            this.switchTaskTab(this.currentTaskTab);
        }
        
        // If switching to menus, refresh both tabs
        if (section === 'menus') {
            this.renderMenuAiPanel();
            this.switchMenuTab(this.currentMenuTab);
        }

        if (section === 'share') {
            this.renderShareControls();
            this.renderSharePreview();
        }

        // If switching to agenda, refresh the per-person day view
        if (section === 'schedule') {
            this.renderAgenda();
        }

        // If switching to comptes, refresh the active tab
        if (section === 'comptes') {
            this.switchAccountsTab(this.currentAccountsTab);
        }
        
        if (section === 'home') {
            this.updateHomeStats();
        }
    }
    
    switchMenuTab(tab) {
        this.currentMenuTab = tab;
        
        document.querySelectorAll('.menu-tab-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.tab === tab);
        });
        
        document.querySelectorAll('.menu-tab-pane').forEach(pane => {
            pane.classList.toggle('active', pane.id === tab);
        });
        
        this.renderMenuAgenda();
        this.renderShoppingList();
    }

    switchMenuMealSlot(slot) {
        const agendaSlots = this.menuAgendaSlots || ['petitDejeuner', 'dejeuner', 'diner', 'gouter'];
        if (!agendaSlots.includes(slot)) return;
        this.currentMenuMealSlot = slot;
        this.renderMenuAgenda();
    }
    
    switchAdminTab(tab) {
        this.currentAdminTab = tab;
        
        // Update tab buttons
        document.querySelectorAll('.admin-tab-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.tab === tab);
        });
        
        // Update tab panes
        document.querySelectorAll('.admin-tab-pane').forEach(pane => {
            pane.classList.toggle('active', pane.id === tab);
        });

        if (tab === 'rituals') {
            this.renderRituals();
        } else if (tab === 'leisures') {
            this.renderLeisures();
        } else if (tab === 'hours') {
            this.renderScheduleSettings();
        }
    }
    
    switchAppointmentTab(tab) {
        this.currentAppointmentTab = tab;
        
        // Update tab buttons
        document.querySelectorAll('.appointment-tab-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.tab === tab);
        });
        
        // Update tab panes
        document.querySelectorAll('.appointment-tab-pane').forEach(pane => {
            pane.classList.toggle('active', pane.id === tab);
        });
        
        // Render content based on tab
        if (tab === 'upcoming') {
            this.renderUpcomingAppointments();
        } else if (tab === 'scheduled') {
            this.renderScheduledAppointments();
        } else if (tab === 'medications') {
            this.renderMedicationOrders();
        } else if (tab === 'calendar') {
            this.renderCalendar();
        }
    }
    
    setShareStatus(message = '', type = '') {
        const element = document.getElementById('shareStatus');
        if (!element) return;
        element.textContent = message;
        element.classList.toggle('error', type === 'error');
        element.classList.toggle('success', type === 'success');
    }

    renderShareControls() {
        const memberSelect = document.getElementById('shareMember');
        const daySelect = document.getElementById('shareDay');
        const monthInput = document.getElementById('shareMonth');
        if (!memberSelect || !daySelect || !monthInput) return;

        const selectedMember = memberSelect.value === '' ? '0' : memberSelect.value;
        memberSelect.innerHTML = this.members.length > 0
            ? this.members.map((member, index) => `<option value="${index}">${this.escapeHtml(member.name)}</option>`).join('')
            : '<option value="">Aucun membre</option>';
        if (this.members.length > 0) {
            memberSelect.value = Number(selectedMember) >= this.members.length ? '0' : selectedMember;
        }

        if (daySelect.options.length !== this.daysOfWeek.length) {
            daySelect.innerHTML = this.daysOfWeek.map((day, index) => `<option value="${index}">${day}</option>`).join('');
            daySelect.value = String((new Date().getDay() + 6) % 7);
        }

        if (!monthInput.value) {
            const now = new Date();
            monthInput.value = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
        }
    }

    renderSharePreview() {
        this.renderShareControls();
        const memberIndex = parseInt(document.getElementById('shareMember')?.value, 10);
        const dayIndex = parseInt(document.getElementById('shareDay')?.value, 10);
        const month = document.getElementById('shareMonth')?.value || '';
        this.shareText = this.buildShareText(memberIndex, dayIndex, month);
        const preview = document.getElementById('sharePreview');
        if (preview) preview.textContent = this.shareText;
        this.setShareStatus('');
    }

    buildShareText(memberIndex, dayIndex, monthKey) {
        const member = this.members[memberIndex];
        if (!member) return 'Ajoutez des membres dans Admin pour créer un récapitulatif.';
        const safeDayIndex = Number.isInteger(dayIndex) && dayIndex >= 0 && dayIndex < 7
            ? dayIndex
            : (new Date().getDay() + 6) % 7;
        const now = new Date();
        const match = /^(\d{4})-(\d{2})$/.exec(monthKey || '');
        const year = match ? Number(match[1]) : now.getFullYear();
        const month = match ? Number(match[2]) - 1 : now.getMonth();
        const monthKeyValue = `${year}-${String(month + 1).padStart(2, '0')}`;
        const monthLabel = `${this.months[month]} ${year}`;
        const lines = [
            '🏠 Plannificateur Maison',
            `👤 ${member.name} — ${this.daysOfWeek[safeDayIndex]}`,
            `📅 Rendez-vous : ${monthLabel}`,
            '',
            '🍽 Menus de la semaine'
        ];

        this.daysOfWeek.forEach((day, index) => {
            const breakfast = this.getPersonalMealTitle(index, memberIndex, 'petitDejeuner') || '—';
            const snack = this.getPersonalMealTitle(index, memberIndex, 'gouter') || '—';
            const lunch = this.menuPlan.dejeuner[index] || '—';
            const dinner = this.menuPlan.diner[index] || '—';
            lines.push(`${day} : petit-déjeuner ${breakfast} ; goûter ${snack} ; déjeuner ${lunch} ; dîner ${dinner}`);
        });

        lines.push('', `📋 Planning de ${member.name} — ${this.daysOfWeek[safeDayIndex]}`);
        const blocks = this.buildDayBlocks(member, memberIndex, safeDayIndex);
        if (blocks.length > 0) {
            blocks.forEach(block => {
                lines.push(`${this.formatMinutes(block.start)} - ${this.formatMinutes(block.end)} : ${block.label}`);
            });
        } else {
            lines.push('Aucun bloc planifié pour ce jour.');
        }

        lines.push('', '✅ Tâches');
        const distributionDay = this.isValidDistribution(this.distribution)
            ? this.distribution.days.find(day => day.dayIndex === safeDayIndex)
            : null;
        const memberEntry = distributionDay && Array.isArray(distributionDay.entries)
            ? distributionDay.entries.find(entry => entry.member && entry.member.name === member.name)
            : null;
        if (memberEntry && memberEntry.assigned.length > 0) {
            memberEntry.assigned.forEach(task => {
                lines.push(`${task.done ? '[x]' : '[ ]'} ${task.title} (${task.duration} min)`);
            });
        } else {
            const dedicatedTasks = this.houseTasks.filter(task => task.personIndex === memberIndex);
            if (dedicatedTasks.length > 0) {
                dedicatedTasks.forEach(task => lines.push(`• ${task.title} (${task.duration} min)`));
            } else {
                lines.push('Aucune tâche planifiée pour ce jour.');
            }
        }

        lines.push('', `📅 Rendez-vous de ${monthLabel}`);
        const scheduled = this.appointments
            .filter(appointment => appointment.date && appointment.date.slice(0, 7) === monthKeyValue)
            .sort((a, b) => `${a.date} ${a.time || ''}`.localeCompare(`${b.date} ${b.time || ''}`));
        const upcoming = this.appointments.filter(appointment => {
            if (appointment.date || appointment.targetMonth !== month) return false;
            const targetYear = appointment.targetYear || (appointment.targetMonth >= now.getMonth() ? now.getFullYear() : now.getFullYear() + 1);
            return targetYear === year;
        });

        scheduled.forEach(appointment => {
            const person = appointment.personIndex !== null && appointment.personIndex !== undefined
                ? this.members[appointment.personIndex]?.name
                : null;
            const time = appointment.time ? ` à ${appointment.time}` : '';
            const location = appointment.location ? ` — ${appointment.location}` : '';
            lines.push(`• ${this.formatDate(appointment.date)}${time} : ${appointment.title}${person ? ` (${person})` : ''}${location}`);
        });
        upcoming.forEach(appointment => {
            const person = appointment.personIndex !== null && appointment.personIndex !== undefined
                ? this.members[appointment.personIndex]?.name
                : null;
            lines.push(`• À planifier : ${appointment.title} — ${monthLabel}${person ? ` (${person})` : ''}`);
        });
        if (scheduled.length === 0 && upcoming.length === 0) lines.push('Aucun rendez-vous ce mois-ci.');

        return lines.join('\n');
    }

    async shareNative() {
        if (!this.shareText) this.renderSharePreview();
        if (!this.shareText) return;
        if (typeof navigator !== 'undefined' && navigator.share) {
            try {
                await navigator.share({ title: 'Plannificateur Maison', text: this.shareText });
                this.setShareStatus('Partage ouvert.', 'success');
            } catch (error) {
                if (error.name !== 'AbortError') this.setShareStatus('Le partage natif est indisponible.', 'error');
            }
        } else {
            await this.copyShareText();
        }
    }

    shareWhatsApp() {
        if (!this.shareText) this.renderSharePreview();
        if (!this.shareText) return;
        const link = document.createElement('a');
        link.href = `https://wa.me/?text=${encodeURIComponent(this.shareText)}`;
        link.target = '_blank';
        link.rel = 'noopener';
        document.body.appendChild(link);
        link.click();
        link.remove();
        this.setShareStatus('WhatsApp ouvert avec le récapitulatif.', 'success');
    }

    async copyShareText() {
        if (!this.shareText) this.renderSharePreview();
        if (!this.shareText) return;
        try {
            if (typeof navigator !== 'undefined' && navigator.clipboard && window.isSecureContext) {
                await navigator.clipboard.writeText(this.shareText);
            } else {
                const textarea = document.createElement('textarea');
                textarea.value = this.shareText;
                textarea.style.position = 'fixed';
                textarea.style.opacity = '0';
                document.body.appendChild(textarea);
                textarea.select();
                const copied = document.execCommand('copy');
                textarea.remove();
                if (!copied) throw new Error('Copie impossible.');
            }
            this.setShareStatus('Texte copié. Collez-le dans Google Chat.', 'success');
        } catch (error) {
            this.setShareStatus('Copie impossible. Sélectionnez le texte du récapitulatif.', 'error');
        }
    }

    // ===== Utility Functions =====
    calculateAgeFromBirthday(birthday) {
        if (!birthday) {
            document.getElementById('memberAge').value = '';
            return 0;
        }
        
        const birthDate = new Date(birthday);
        const today = new Date();
        let age = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();
        
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
            age--;
        }
        
        document.getElementById('memberAge').value = age;
        return age;
    }
    
    getDayStatus(member, dayIndex) {
        if (member.schedule && member.schedule[dayIndex]) {
            return member.schedule[dayIndex];
        }
        return 'Sur site'; // Default
    }
    
    setNutritionGoalsForm(goals = {}) {
        const fields = {
            memberCalories: 'calories',
            memberProteinMin: 'proteinMin',
            memberCarbsMin: 'carbsMin',
            memberFatMin: 'fatMin',
            memberFiberMin: 'fiberMin'
        };
        Object.entries(fields).forEach(([id, key]) => {
            const element = document.getElementById(id);
            if (element) element.value = goals[key] ?? '';
        });
    }

    readNutritionGoalsFromForm() {
        const read = id => {
            const element = document.getElementById(id);
            if (!element || element.value === '') return null;
            const value = Number(element.value);
            return Number.isFinite(value) && value >= 0 ? value : null;
        };
        return {
            calories: read('memberCalories'),
            proteinMin: read('memberProteinMin'),
            carbsMin: read('memberCarbsMin'),
            fatMin: read('memberFatMin'),
            fiberMin: read('memberFiberMin')
        };
    }

    // ===== Members Management =====
    openMemberForm(member = null, index = null) {
        const overlay = document.getElementById('memberFormOverlay');
        
        if (member) {
            // Edit mode
            this.currentEditIndex = index;
            this.currentEditType = 'member';
            document.getElementById('memberFormTitle').textContent = 'Modifier le membre';
            document.getElementById('memberName').value = member.name || '';
            document.getElementById('memberBirthday').value = member.birthday || '';
            this.calculateAgeFromBirthday(member.birthday || '');
            document.getElementById('memberFatigue').value = member.fatigue || 1;
            document.getElementById('memberStress').value = member.stress || 1;
            document.getElementById('memberBedtime').value = member.bedtime || '20:30';
            document.getElementById('memberTaskTimeMax').value = this.getMemberTaskTimeMax(member);
            document.getElementById('memberAlwaysMeals').checked = Boolean(member.alwaysCountForMeals);
            document.getElementById('memberDislikes').value = member.dislikes || '';
            this.setNutritionGoalsForm(member.nutritionGoals || {});
            
            // Set schedule
            this.renderScheduleInputs(member.schedule || {});
        } else {
            // Add mode
            this.currentEditIndex = null;
            this.currentEditType = null;
            document.getElementById('memberFormTitle').textContent = 'Ajouter un membre';
            document.getElementById('memberName').value = '';
            document.getElementById('memberBirthday').value = '';
            document.getElementById('memberAge').value = '';
            document.getElementById('memberFatigue').value = 1;
            document.getElementById('memberStress').value = 1;
            document.getElementById('memberBedtime').value = '20:30';
            document.getElementById('memberTaskTimeMax').value = 120;
            document.getElementById('memberAlwaysMeals').checked = false;
            document.getElementById('memberDislikes').value = '';
            this.setNutritionGoalsForm();
            
            // Set default schedule
            const defaultSchedule = {};
            this.daysOfWeek.forEach((day, idx) => {
                defaultSchedule[idx] = 'Sur site';
            });
            this.renderScheduleInputs(defaultSchedule);
        }
        
        overlay.classList.add('active');
    }
    
    renderScheduleInputs(schedule) {
        const container = document.getElementById('memberSchedule');
        container.innerHTML = '';
        
        this.daysOfWeek.forEach((day, index) => {
            const row = document.createElement('div');
            row.className = 'schedule-row';
            row.innerHTML = `
                <span class="day-label">${day}</span>
                <select class="status-select" data-day="${index}">
                    ${this.statusOptions.map(opt => `
                        <option value="${opt}" ${schedule[index] === opt ? 'selected' : ''}>${opt}</option>
                    `).join('')}
                </select>
            `;
            container.appendChild(row);
        });
    }
    
    saveMember() {
        const name = document.getElementById('memberName').value.trim();
        const birthday = document.getElementById('memberBirthday').value;
        const fatigue = parseInt(document.getElementById('memberFatigue').value) || 1;
        const stress = parseInt(document.getElementById('memberStress').value) || 1;
        const bedtime = document.getElementById('memberBedtime').value || '20:30';
        const taskTimeMaxRaw = document.getElementById('memberTaskTimeMax').value;
        const taskTimeMax = taskTimeMaxRaw === '' ? null : Math.max(0, parseInt(taskTimeMaxRaw) || 0);
        const alwaysCountForMeals = Boolean(document.getElementById('memberAlwaysMeals')?.checked);
        const dislikes = document.getElementById('memberDislikes')?.value.trim() || '';
        const nutritionGoals = this.readNutritionGoalsFromForm();
        
        if (!name) {
            alert('Veuillez entrer un prénom pour le membre');
            return;
        }
        
        // Get schedule
        const schedule = {};
        document.querySelectorAll('#memberSchedule .status-select').forEach(select => {
            const dayIndex = parseInt(select.dataset.day);
            schedule[dayIndex] = select.value;
        });
        
        // Calculate age
        const age = this.calculateAgeFromBirthday(birthday);
        
        const member = { name, birthday, age, fatigue, stress, bedtime, schedule, taskTimeMax, alwaysCountForMeals, dislikes, nutritionGoals };
        
        if (this.currentEditIndex !== null) {
            // Update existing
            this.members[this.currentEditIndex] = member;
        } else {
            // Add new
            this.members.push(member);
        }
        
        this.saveData();
        this.closeAllForms();
        this.renderMembers();
    }
    
    deleteMember(index) {
        if (confirm('Êtes-vous sûr de vouloir supprimer ce membre ?')) {
            this.members.splice(index, 1);
            this.saveData();
            this.renderMembers();
        }
    }
    
    renderMembers() {
        const container = document.getElementById('membersList');
        
        if (this.members.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-users"></i>
                    <p>Aucun membre ajouté pour l'instant</p>
                </div>
            `;
            return;
        }
        
        container.innerHTML = this.members.map((member, index) => {
            const birthday = member.birthday ? new Date(member.birthday) : null;
            const birthdayStr = birthday ? birthday.toLocaleDateString('fr-FR') : 'Non spécifié';
            const nutritionGoals = member.nutritionGoals || {};
            const hasNutritionGoals = Object.values(nutritionGoals).some(value => value !== null && value !== undefined && value !== '');
            
            return `
            <div class="member-card">
                <div class="member-header">
                    <span class="member-name">${this.escapeHtml(member.name)}</span>
                    <div class="card-actions">
                        <button class="btn-edit" onclick="app.editMember(${index})">
                            <i class="fas fa-edit"></i> Modifier
                        </button>
                        <button class="btn-delete" onclick="app.deleteMember(${index})">
                            <i class="fas fa-trash"></i> Supprimer
                        </button>
                    </div>
                </div>
                <div class="member-info">
                    <div class="info-item">
                        <i class="fas fa-birthday-cake"></i>
                        <span><strong>Âge:</strong> ${member.age || 'Non spécifié'} ans</span>
                    </div>
                    <div class="info-item">
                        <i class="fas fa-calendar"></i>
                        <span><strong>Anniversaire:</strong> ${birthdayStr}</span>
                    </div>
                    <div class="info-item">
                        <i class="fas fa-bed"></i>
                        <span><strong>Coucher:</strong> ${this.escapeHtml(member.bedtime || '20:30')}</span>
                    </div>
                    ${member.alwaysCountForMeals ? `
                    <div class="info-item">
                        <i class="fas fa-utensils"></i>
                        <span><strong>Repas:</strong> toujours compté(e) au midi et au soir</span>
                    </div>` : ''}
                    ${member.dislikes ? `
                    <div class="info-item">
                        <i class="fas fa-ban"></i>
                        <span><strong>Dégoûts:</strong> ${this.escapeHtml(member.dislikes)}</span>
                    </div>` : ''}
                    ${hasNutritionGoals ? `
                    <div class="info-item">
                        <i class="fas fa-chart-line"></i>
                        <span><strong>Objectif:</strong> ${nutritionGoals.calories || '—'} kcal/j · P ≥ ${nutritionGoals.proteinMin || 0} g · F ≥ ${nutritionGoals.fiberMin || 0} g</span>
                    </div>` : ''}
                    <div class="info-item">
                        <i class="fas fa-tired"></i>
                        <span><strong>Fatigue:</strong> ${member.fatigue === 6 ? '🤒 Malade' : member.fatigue + '/5'}
                        <span class="fatigue-indicator fatigue-${member.fatigue}"></span>
                        </span>
                    </div>
                    <div class="info-item">
                        <i class="fas fa-brain"></i>
                        <span><strong>Stress:</strong> ${member.stress}/5 
                        <span class="stress-indicator stress-${member.stress}"></span>
                        </span>
                    </div>
                    <div class="info-item">
                        <i class="fas fa-hourglass-half"></i>
                        <span><strong>Temps max tâches:</strong> ${this.getMemberTaskTimeMax(member)} min/jour</span>
                    </div>
                </div>
                <div class="member-schedule">
                    <h4>Emploi du temps hebdomadaire</h4>
                    <div class="schedule-grid">
                        ${this.daysOfWeek.map((day, idx) => {
                            const status = this.getDayStatus(member, idx);
                            const statusClass = this.getStatusClass(status);
                            return `
                                <div class="schedule-day">
                                    <span class="day-name">${day}</span>
                                    <span class="status-badge ${statusClass}">${status}</span>
                                </div>
                            `;
                        }).join('')}
                    </div>
                </div>
            </div>
        `}).join('');
    }
    
    getStatusClass(status) {
        const classes = {
            'Sur site': 'status-site',
            'Télétravail': 'status-remote',
            "À l'école": 'status-school',
            'École': 'status-school',
            'École/Cantine': 'status-school',
            'École/Garderie': 'status-school',
            'École/Cantine/Garderie': 'status-school',
            'En congés': 'status-vacation',
            'En sortie': 'status-outing',
            'En vacances': 'status-holiday'
        };
        return classes[status] || 'status-site';
    }
    
    editMember(index) {
        this.openMemberForm(this.members[index], index);
    }
    
    // ===== Stores Management =====
    openStoreForm(store = null, index = null) {
        const overlay = document.getElementById('storeFormOverlay');
        
        if (store) {
            // Edit mode
            this.currentEditIndex = index;
            this.currentEditType = 'store';
            document.getElementById('storeFormTitle').textContent = 'Modifier le magasin';
            document.getElementById('storeName').value = store.name || '';
        } else {
            // Add mode
            this.currentEditIndex = null;
            this.currentEditType = null;
            document.getElementById('storeFormTitle').textContent = 'Ajouter un magasin';
            document.getElementById('storeName').value = '';
        }
        
        overlay.classList.add('active');
    }
    
    saveStore() {
        const name = document.getElementById('storeName').value.trim();
        
        if (!name) {
            alert('Veuillez entrer un nom pour le magasin');
            return;
        }
        
        const store = { name };
        
        if (this.currentEditIndex !== null) {
            // Update existing
            this.stores[this.currentEditIndex] = store;
        } else {
            // Add new
            this.stores.push(store);
        }
        
        this.saveData();
        this.closeAllForms();
        this.renderStores();
    }
    
    deleteStore(index) {
        if (confirm('Êtes-vous sûr de vouloir supprimer ce magasin ?')) {
            this.stores.splice(index, 1);
            this.saveData();
            this.renderStores();
        }
    }
    
    renderStores() {
        const container = document.getElementById('storesList');
        
        if (this.stores.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-store"></i>
                    <p>Aucun magasin ajouté pour l'instant</p>
                </div>
            `;
            return;
        }
        
        container.innerHTML = this.stores.map((store, index) => `
            <div class="store-card">
                <div class="store-header">
                    <span class="store-name">${this.escapeHtml(store.name)}</span>
                    <div class="card-actions">
                        <button class="btn-edit" onclick="app.editStore(${index})">
                            <i class="fas fa-edit"></i> Modifier
                        </button>
                        <button class="btn-delete" onclick="app.deleteStore(${index})">
                            <i class="fas fa-trash"></i> Supprimer
                        </button>
                    </div>
                </div>
                <div class="store-info">
                    <div class="info-item">
                        <i class="fas fa-map-marker-alt"></i>
                        <span>Magasin enregistré pour les courses</span>
                    </div>
                </div>
            </div>
        `).join('');
    }
    
    editStore(index) {
        this.openStoreForm(this.stores[index], index);
    }
    
    // ===== Meals Management =====
    setMealSlotsForm(slots) {
        const selected = Array.isArray(slots) && slots.length > 0 ? slots : this.menuSlots;
        document.querySelectorAll('#mealSlots input[type="checkbox"]').forEach(cb => {
            cb.checked = selected.includes(cb.value);
        });
    }

    readMealSlotsForm() {
        return Array.from(document.querySelectorAll('#mealSlots input[type="checkbox"]:checked'))
            .map(cb => cb.value);
    }

    setMealNutritionForm(nutrition = {}) {
        const fields = {
            mealCalories: 'calories',
            mealProtein: 'protein',
            mealCarbs: 'carbs',
            mealFat: 'fat',
            mealFiber: 'fiber'
        };
        Object.entries(fields).forEach(([id, key]) => {
            const element = document.getElementById(id);
            if (element) element.value = nutrition[key] ?? '';
        });
    }

    readMealNutritionForm() {
        const read = id => {
            const element = document.getElementById(id);
            if (!element || element.value === '') return null;
            const value = Number(element.value);
            return Number.isFinite(value) && value >= 0 ? value : null;
        };
        const nutrition = {
            calories: read('mealCalories'),
            protein: read('mealProtein'),
            carbs: read('mealCarbs'),
            fat: read('mealFat'),
            fiber: read('mealFiber')
        };
        return Object.values(nutrition).some(value => value !== null) ? nutrition : null;
    }

    mealMatchesSlot(meal, slot) {
        return !Array.isArray(meal.slots) || meal.slots.length === 0 || meal.slots.includes(slot);
    }

    openMealForm(meal = null, index = null) {
        const overlay = document.getElementById('mealFormOverlay');
        
        if (meal) {
            // Edit mode
            this.currentEditIndex = index;
            this.currentEditType = 'meal';
            document.getElementById('mealFormTitle').textContent = 'Modifier le repas';
            document.getElementById('mealTitle').value = meal.title || '';
            document.getElementById('mealPrepTime').value = meal.prepTime || '';
            document.getElementById('mealServings').value = meal.servings || 1;
            document.getElementById('mealIngredients').value = meal.ingredients?.join('\n') || '';
            document.getElementById('mealSteps').value = meal.steps?.join('\n') || '';
            this.setMealSlotsForm(meal.slots);
            this.setMealNutritionForm(meal.nutrition || {});
            
            // Set months
            this.renderMonthCheckboxes(meal.months || []);
        } else {
            // Add mode
            this.currentEditIndex = null;
            this.currentEditType = null;
            document.getElementById('mealFormTitle').textContent = 'Ajouter un repas';
            document.getElementById('mealTitle').value = '';
            document.getElementById('mealPrepTime').value = '';
            document.getElementById('mealServings').value = 1;
            document.getElementById('mealIngredients').value = '';
            document.getElementById('mealSteps').value = '';
            this.setMealSlotsForm();
            this.setMealNutritionForm();
            
            // Set months
            this.renderMonthCheckboxes([]);
        }
        
        overlay.classList.add('active');
    }
    
    renderMonthCheckboxes(selectedMonths) {
        const container = document.getElementById('mealMonths');
        container.innerHTML = '';
        
        const allMonths = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
        allMonths.forEach(month => {
            const label = document.createElement('label');
            label.style.display = 'inline-block';
            label.style.marginRight = '10px';
            label.innerHTML = `
                <input type="checkbox" value="${month}" ${selectedMonths.includes(month) ? 'checked' : ''}> ${month}
            `;
            container.appendChild(label);
        });
    }
    
    saveMeal() {
        const title = document.getElementById('mealTitle').value.trim();
        const prepTime = document.getElementById('mealPrepTime').value.trim();
        const servings = parseInt(document.getElementById('mealServings').value) || 1;
        const ingredients = document.getElementById('mealIngredients').value
            .split('\n')
            .map(i => i.trim())
            .filter(i => i);
        const steps = document.getElementById('mealSteps').value
            .split('\n')
            .map(s => s.trim())
            .filter(s => s);
        const slots = this.readMealSlotsForm();
        const nutrition = this.readMealNutritionForm();
        
        // Get selected months
        const months = [];
        document.querySelectorAll('#mealMonths input[type="checkbox"]:checked').forEach(cb => {
            months.push(cb.value);
        });
        
        if (!title) {
            alert('Veuillez entrer un titre pour le repas');
            return;
        }
        
        if (ingredients.length === 0) {
            alert('Veuillez ajouter au moins un ingrédient');
            return;
        }
        
        if (steps.length === 0) {
            alert('Veuillez ajouter au moins une étape');
            return;
        }

        if (slots.length === 0) {
            alert('Veuillez sélectionner au moins un type de repas');
            return;
        }
        
        const meal = { title, prepTime, servings, ingredients, steps, months, slots, ...(nutrition ? { nutrition } : {}) };
        
        if (this.currentEditIndex !== null) {
            // Update existing
            this.meals[this.currentEditIndex] = meal;
        } else {
            // Add new
            this.meals.push(meal);
        }
        
        this.saveData();
        this.closeAllForms();
        this.renderMeals();
    }
    
    deleteMeal(index) {
        if (confirm('Êtes-vous sûr de vouloir supprimer ce repas ?')) {
            this.meals.splice(index, 1);
            this.saveData();
            this.renderMeals();
        }
    }
    
    renderMeals() {
        const container = document.getElementById('mealsList');
        
        if (this.meals.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-utensils"></i>
                    <p>Aucun repas ajouté pour l'instant</p>
                </div>
            `;
            return;
        }
        
        container.innerHTML = this.meals.map((meal, index) => `
            <div class="meal-card">
                <div class="meal-header">
                    <span class="meal-title">${this.escapeHtml(meal.title)}</span>
                    <div class="card-actions">
                        <button class="btn-edit" onclick="app.editMeal(${index})">
                            <i class="fas fa-edit"></i> Modifier
                        </button>
                        <button class="btn-delete" onclick="app.deleteMeal(${index})">
                            <i class="fas fa-trash"></i> Supprimer
                        </button>
                    </div>
                </div>
                <div class="meal-info">
                    <div class="info-item">
                        <i class="fas fa-clock"></i>
                        <span><strong>Préparation:</strong> ${meal.prepTime || 'Non spécifié'}</span>
                    </div>
                    <div class="info-item">
                        <i class="fas fa-users"></i>
                        <span><strong>Portions:</strong> ${meal.servings}</span>
                    </div>
                    <div class="info-item">
                        <i class="fas fa-utensils"></i>
                        <span><strong>Types:</strong> ${meal.slots?.length ? meal.slots.map(slot => this.menuSlotLabels[slot] || slot).join(', ') : 'Tous les repas'}</span>
                    </div>
                    <div class="info-item months-info">
                        <i class="fas fa-calendar"></i>
                        <span><strong>Mois:</strong> 
                        ${meal.months?.length > 0 ? meal.months.map(m => `<span class="month-tag">${m}</span>`).join('') : 'Tous'}
                        </span>
                    </div>
                    ${meal.nutrition ? `
                    <div class="info-item nutrition-info">
                        <i class="fas fa-chart-line"></i>
                        <span><strong>Nutrition:</strong> ${meal.nutrition.calories || 0} kcal · P ${meal.nutrition.protein || 0} g · G ${meal.nutrition.carbs || 0} g · L ${meal.nutrition.fat || 0} g · F ${meal.nutrition.fiber || 0} g</span>
                    </div>` : ''}
                </div>
                <details class="meal-details">
                    <summary>Voir la recette</summary>
                    <div class="meal-details-content">
                        <div class="meal-section">
                            <h4>Ingrédients (${meal.ingredients?.length || 0})</h4>
                            <ul class="ingredients-list">
                                ${meal.ingredients?.map(ing => `<li>${this.escapeHtml(ing)}</li>`).join('') || ''}
                            </ul>
                        </div>
                        <div class="meal-section">
                            <h4>Étapes (${meal.steps?.length || 0})</h4>
                            <ol class="steps-list">
                                ${meal.steps?.map((step, i) => `<li>${i + 1}. ${this.escapeHtml(step)}</li>`).join('') || ''}
                            </ol>
                        </div>
                    </div>
                </details>
            </div>
        `).join('');
    }
    
    editMeal(index) {
        this.openMealForm(this.meals[index], index);
    }
    
    importMarkdownMenuRecipes() {
        const storageKey = 'markdownMenuRecipesImportedV1';
        const recipes = this.getMarkdownMenuRecipes();
        if (recipes.length === 0 || localStorage.getItem(storageKey)) return;
        const existingMeals = new Map(this.meals.map(meal => [this.normalizeText(meal.title), meal]));
        let added = 0;
        recipes.forEach(recipe => {
            const key = this.normalizeText(recipe.title);
            if (existingMeals.has(key)) return;
            const newMeal = { ...recipe };
            this.meals.push(newMeal);
            existingMeals.set(key, newMeal);
            added++;
        });
        if (added > 0) this.saveData();
        localStorage.setItem(storageKey, 'true');
    }

    addGeneratedMealsToLibrary() {
        const generatedMeals = [
            ...Object.entries(this.menuGeneratedMeals).map(([key, meal]) => ({ meal, slot: key.split(':')[0] })),
            ...Object.entries(this.menuPersonalMeals).map(([key, meal]) => ({ meal, slot: key.split(':')[0] }))
        ].filter(entry => entry.meal && entry.meal.generated && entry.meal.title);
        if (generatedMeals.length === 0) {
            this.setMenuAiStatus('Génère d\'abord des menus pour ajouter leurs recettes.', 'error');
            return;
        }
        const existingMeals = new Map(this.meals.map(meal => [this.normalizeText(meal.title), meal]));
        let added = 0;
        generatedMeals.forEach(({ meal, slot }) => {
            const key = this.normalizeText(meal.title);
            const existing = existingMeals.get(key);
            if (existing) {
                if (Array.isArray(existing.slots) && !existing.slots.includes(slot)) existing.slots.push(slot);
                return;
            }
            const newMeal = {
                title: meal.title,
                prepTime: '',
                servings: meal.baseServings || 1,
                ingredients: meal.ingredients || [],
                steps: meal.steps || [],
                months: meal.months || [],
                slots: [slot],
                nutrition: meal.nutrition || {}
            };
            this.meals.push(newMeal);
            existingMeals.set(key, newMeal);
            added++;
        });
        this.saveData();
        this.renderMeals();
        this.setMenuAiStatus(
            added > 0
                ? `✓ ${added} recette(s) ajoutée(s) dans Admin › Repas.`
                : 'Toutes les recettes générées sont déjà dans Admin › Repas.',
            added > 0 ? 'success' : ''
        );
    }

    getMealByTitle(title) {
        return this.meals.find(m => m.title === title) || null;
    }

    findMenuMealByTitle(title, key, personal = false) {
        if (!title) return null;
        const generated = personal ? this.menuPersonalMeals?.[key] : this.menuGeneratedMeals?.[key];
        if (generated?.title === title) return generated;
        const initial = personal ? this.menuPersonalInitialProposals?.[key] : this.menuInitialProposals?.[key];
        if (initial?.title === title) return initial;
        const libraryMeal = (this.meals || []).find(meal => meal.title === title);
        if (libraryMeal) return libraryMeal;
        const allMeals = [
            ...Object.values(this.menuGeneratedMeals || {}),
            ...Object.values(this.menuPersonalMeals || {}),
            ...Object.values(this.menuInitialProposals || {}),
            ...Object.values(this.menuPersonalInitialProposals || {})
        ];
        return allMeals.find(meal => meal?.title === title) || null;
    }

    captureManualMenuSelections() {
        this.ensureManualMenuSelections();
        this.daysOfWeek.forEach((_, dayIndex) => {
            this.sharedMenuSlots.forEach(slot => {
                const key = this.getGeneratedMealKey(dayIndex, slot);
                const title = this.menuPlan[slot]?.[dayIndex] || '';
                if (!title || this.menuGeneratedMeals[key]) {
                    delete this.manualMenuSelections.shared[key];
                    return;
                }
                const existing = this.manualMenuSelections.shared[key];
                if (!existing || existing.title !== title) {
                    this.manualMenuSelections.shared[key] = {
                        title,
                        meal: this.findMenuMealByTitle(title, key, false)
                    };
                }
            });
            this.personalMenuSlots.forEach(slot => {
                this.members.forEach((__, memberIndex) => {
                    const key = this.getPersonalMealKey(dayIndex, memberIndex, slot);
                    const title = this.getPersonalMealTitle(dayIndex, memberIndex, slot);
                    if (!title || this.menuPersonalMeals[key]) {
                        delete this.manualMenuSelections.personal[key];
                        return;
                    }
                    const existing = this.manualMenuSelections.personal[key];
                    if (!existing || existing.title !== title) {
                        this.manualMenuSelections.personal[key] = {
                            title,
                            meal: this.findMenuMealByTitle(title, key, true)
                        };
                    }
                });
            });
        });
    }

    applyManualMenuSelections(plan, generatedMeals, personalTitles, personalMeals) {
        this.ensureManualMenuSelections();
        Object.entries(this.manualMenuSelections.shared).forEach(([key, selection]) => {
            const [slot, dayValue] = key.split(':');
            const dayIndex = Number(dayValue);
            if (!this.sharedMenuSlots.includes(slot) || !Number.isInteger(dayIndex) || !plan[slot] || !selection.title) return;
            plan[slot][dayIndex] = selection.title;
            if (!selection.meal) {
                const generatedCandidate = generatedMeals[key];
                const candidate = generatedCandidate?.title === selection.title
                    ? generatedCandidate
                    : this.findMenuMealByTitle(selection.title, key, false);
                if (candidate?.title === selection.title) selection.meal = { ...candidate, generated: false };
            } else {
                selection.meal = { ...selection.meal, generated: false };
            }
            delete generatedMeals[key];
        });
        Object.entries(this.manualMenuSelections.personal).forEach(([key, selection]) => {
            const [slot, dayValue, memberValue] = key.split(':');
            const dayIndex = Number(dayValue);
            const memberIndex = Number(memberValue);
            if (!this.personalMenuSlots.includes(slot) || !Number.isInteger(dayIndex) ||
                !Number.isInteger(memberIndex) || !this.members[memberIndex] || !selection.title) return;
            personalTitles[key] = selection.title;
            if (!selection.meal) {
                const generatedCandidate = personalMeals[key];
                const candidate = generatedCandidate?.title === selection.title
                    ? generatedCandidate
                    : this.findMenuMealByTitle(selection.title, key, true);
                if (candidate?.title === selection.title) selection.meal = { ...candidate, generated: false };
            } else {
                selection.meal = { ...selection.meal, generated: false };
            }
            delete personalMeals[key];
        });
    }

    setMenuSlot(dayIndex, slot, title) {
        const key = this.getGeneratedMealKey(dayIndex, slot);
        const cleanTitle = title || '';
        const manualSelections = this.ensureManualMenuSelections();
        const currentGenerated = this.menuGeneratedMeals[key];
        if (currentGenerated && !this.menuInitialProposals[key]) this.menuInitialProposals[key] = currentGenerated;
        delete this.menuGeneratedMeals[key];
        delete this.menuRatings[key];
        this.menuPlan[slot][dayIndex] = cleanTitle;
        if (cleanTitle) {
            const meal = this.findMenuMealByTitle(cleanTitle, key, false);
            manualSelections.shared[key] = {
                title: cleanTitle,
                meal: meal ? { ...meal, generated: false } : null
            };
        } else {
            delete manualSelections.shared[key];
        }
        this.saveData();
        this.renderMenuAgenda();
        this.renderShoppingList();
    }

    setPersonalMenuSlot(dayIndex, memberIndex, slot, title) {
        const key = this.getPersonalMealKey(dayIndex, memberIndex, slot);
        const cleanTitle = title || '';
        const manualSelections = this.ensureManualMenuSelections();
        const currentGenerated = this.menuPersonalMeals[key];
        if (currentGenerated && !this.menuPersonalInitialProposals[key]) this.menuPersonalInitialProposals[key] = currentGenerated;
        if (cleanTitle) {
            this.menuPersonalTitles[key] = cleanTitle;
        } else {
            delete this.menuPersonalTitles[key];
        }
        delete this.menuPersonalMeals[key];
        delete this.menuRatings[key];
        if (cleanTitle) {
            const meal = this.findMenuMealByTitle(cleanTitle, key, true);
            manualSelections.personal[key] = {
                title: cleanTitle,
                meal: meal ? { ...meal, generated: false } : null
            };
        } else {
            delete manualSelections.personal[key];
        }
        this.saveData();
        this.renderMenuAgenda();
        this.renderShoppingList();
    }

    clearMenus() {
        if (!confirm('Vider tous les menus de la semaine ? Les recettes, le stock et les objectifs seront conservés.')) return;
        this.menuPlan = {
            petitDejeuner: Array(7).fill(''),
            dejeuner: Array(7).fill(''),
            gouter: Array(7).fill(''),
            diner: Array(7).fill('')
        };
        this.menuGeneratedMeals = {};
        this.menuPersonalTitles = {};
        this.menuPersonalMeals = {};
        this.menuInitialProposals = {};
        this.menuPersonalInitialProposals = {};
        this.menuRatings = {};
        this.importedShopping = null;
        this.manualMenuSelections = { shared: {}, personal: {} };
        this.saveData();
        this.renderMenuAgenda();
        this.renderShoppingList();
        this.renderMenuAiParticipants();
        this.renderMenuNutrition();
        this.setMenuAiStatus('Menus vidés. Vous pouvez générer une nouvelle proposition locale.', 'success');
    }

    getPortionQuantityDetails(meal, personal = false) {
        if (!Array.isArray(meal?.ingredients)) return [];
        const ratio = Number(meal.portionRatio) || 1;
        const baseServings = Math.max(1, parseInt(meal.baseServings, 10) || (personal ? 1 : 4));
        return meal.ingredients.map(ingredient => ({
            adjusted: this.scaleIngredientQuantity(ingredient, 1 / baseServings),
            reference: this.scaleIngredientQuantity(ingredient, 1 / (ratio * baseServings))
        }));
    }

    renderMenuPortionBadge(dayIndex, slot, memberIndex = null) {
        const meal = memberIndex === null
            ? this.getMenuMealForSlot(dayIndex, slot)
            : this.getPersonalMealForSlot(dayIndex, memberIndex, slot);
        if (!meal?.generated) return '';
        const formatQuantityDetails = (portionMeal, personal) => {
            const details = this.getPortionQuantityDetails(portionMeal, personal);
            if (details.length === 0) return '';
            const items = details.map(({ adjusted, reference }) => {
                const referenceLabel = adjusted === reference
                    ? ''
                    : ` <span class="menu-portion-reference">(portion normale : ${this.escapeHtml(reference)})</span>`;
                return `<li>${this.escapeHtml(adjusted)}${referenceLabel}</li>`;
            }).join('');
            return `<ul>${items}</ul>`;
        };
        const participants = memberIndex === null ? this.getMealParticipants(dayIndex, slot) : [];
        const hasIndividualPortions = memberIndex === null && meal.portionRatios && participants.some(participant => {
            const index = this.members.indexOf(participant);
            return this.getRelativeMealPortionRatio(meal, index) !== 1;
        });
        if (hasIndividualPortions) {
            const rows = participants.map(participant => {
                const index = this.members.indexOf(participant);
                const ratio = this.getAbsoluteMealPortionRatio(meal, index);
                const portionMeal = this.getMealForMemberPortion(meal, index);
                const quantities = formatQuantityDetails(portionMeal, false);
                return `
                    <div class="menu-shared-portion-row">
                        <span class="menu-personal-name">${this.escapeHtml(participant.name)}</span>
                        <span class="menu-portion-badge">Portion ${Math.round(ratio * 100)} %</span>
                        ${quantities}
                    </div>`;
            }).join('');
            return `<details class="menu-portion-details menu-shared-portion-details"><summary class="menu-portion-badge">Portions par personne · voir les quantités</summary><div class="menu-portion-quantities">${rows}</div></details>`;
        }

        const ratio = Number(meal?.portionRatio) || 1;
        if (ratio === 1) return '';
        const percentage = Math.round(ratio * 100);
        const quantities = formatQuantityDetails(meal, memberIndex !== null);
        if (!quantities) {
            return `<span class="menu-portion-badge">Portion ${percentage} %</span>`;
        }
        return `<details class="menu-portion-details"><summary class="menu-portion-badge">Portion ${percentage} % · voir les quantités</summary><div class="menu-portion-quantities"><strong>Pour 1 personne :</strong>${quantities}</div></details>`;
    }

    renderInitialProposalButton(dayIndex, slot, memberIndex = null) {
        const personal = this.isPersonalMenuSlot(slot);
        if (personal && memberIndex === null) return '';
        const key = personal
            ? this.getPersonalMealKey(dayIndex, memberIndex, slot)
            : this.getGeneratedMealKey(dayIndex, slot);
        const initial = personal ? this.menuPersonalInitialProposals[key] : this.menuInitialProposals[key];
        if (!initial) return '';
        const currentTitle = personal
            ? this.getPersonalMealTitle(dayIndex, memberIndex, slot)
            : this.menuPlan[slot]?.[dayIndex];
        if (currentTitle === initial.title) return '';
        const memberArg = personal ? `, ${memberIndex}` : '';
        return `<button type="button" class="btn-secondary menu-restore-proposal" onclick="app.restoreInitialProposal(${dayIndex}, '${slot}'${memberArg})"><i class="fas fa-rotate-left"></i> Rétablir la proposition initiale</button>`;
    }

    restoreInitialProposal(dayIndex, slot, memberIndex = null) {
        const personal = this.isPersonalMenuSlot(slot);
        const manualSelections = this.ensureManualMenuSelections();
        if (personal) {
            if (memberIndex === null) return;
            const key = this.getPersonalMealKey(dayIndex, memberIndex, slot);
            const initial = this.menuPersonalInitialProposals[key];
            if (!initial) return;
            this.menuPersonalTitles[key] = initial.title;
            this.menuPersonalMeals[key] = initial;
            delete manualSelections.personal[key];
            delete this.menuRatings[key];
        } else {
            const key = this.getGeneratedMealKey(dayIndex, slot);
            const initial = this.menuInitialProposals[key];
            if (!initial) return;
            this.menuPlan[slot][dayIndex] = initial.title;
            this.menuGeneratedMeals[key] = initial;
            delete manualSelections.shared[key];
            delete this.menuRatings[key];
        }
        this.saveData();
        this.renderMenuAgenda();
        this.renderShoppingList();
    }

    getMenuRatingKey(dayIndex, slot, memberIndex = null) {
        return this.isPersonalMenuSlot(slot)
            ? `${slot}:${dayIndex}:${memberIndex}`
            : this.getGeneratedMealKey(dayIndex, slot);
    }

    renderMenuRatings(dayIndex, slot, memberIndex = null) {
        const personal = this.isPersonalMenuSlot(slot);
        if (personal && memberIndex === null) return '';
        const title = personal
            ? this.getPersonalMealTitle(dayIndex, memberIndex, slot)
            : this.menuPlan[slot]?.[dayIndex];
        if (!title || this.members.length === 0) return '';
        const ratings = this.menuRatings[this.getMenuRatingKey(dayIndex, slot, memberIndex)] || {};
        const entries = personal
            ? [{ member: this.members[memberIndex], index: memberIndex }]
            : this.members.map((member, index) => ({ member, index }));
        if (entries.some(entry => !entry.member)) return '';
        return `
            <details class="menu-ratings no-print">
                <summary>Notes</summary>
                <div class="menu-ratings-content">
                ${entries.map(({ member, index }) => {
                    const value = Number(ratings[index]) || 0;
                    return `
                        <label class="menu-rating">
                            <span>${this.escapeHtml(member.name)}</span>
                            <select onchange="app.setMenuRating(${dayIndex}, '${slot}', ${index}, this.value)">
                                <option value="">—</option>
                                ${[1, 2, 3, 4, 5].map(note => `<option value="${note}" ${value === note ? 'selected' : ''}>${note}★</option>`).join('')}
                            </select>
                        </label>`;
                }).join('')}
                </div>
            </details>`;
    }

    setMenuRating(dayIndex, slot, memberIndex, value) {
        const key = this.getMenuRatingKey(dayIndex, slot, memberIndex);
        const title = this.isPersonalMenuSlot(slot)
            ? this.getPersonalMealTitle(dayIndex, memberIndex, slot)
            : this.menuPlan[slot]?.[dayIndex];
        const note = parseInt(value, 10);
        if (!this.menuRatings[key]) this.menuRatings[key] = {};
        if (note >= 1 && note <= 5) {
            this.menuRatings[key][memberIndex] = note;
        } else {
            delete this.menuRatings[key][memberIndex];
        }
        if (Object.keys(this.menuRatings[key]).length === 0) delete this.menuRatings[key];

        const historyKey = title ? `${this.normalizeText(title)}|${memberIndex}` : '';
        if (historyKey) {
            if (note >= 1 && note <= 5) {
                this.menuRatingHistory[historyKey] = { title, memberIndex, note };
            } else {
                delete this.menuRatingHistory[historyKey];
            }
        }
        this.saveData();
    }

    getMenuRatingHistoryForTitle(title) {
        const normalizedTitle = this.normalizeText(title);
        return Object.values(this.menuRatingHistory).filter(entry =>
            entry && this.normalizeText(entry.title) === normalizedTitle
        );
    }

    setMenuAiStatus(message = '', type = '') {
        const element = document.getElementById('menuAiStatus');
        if (!element) return;
        element.textContent = message;
        element.classList.toggle('error', type === 'error');
        element.classList.toggle('success', type === 'success');
    }

    saveMenuAiRules() {
        const lunchDiet = document.getElementById('menuAiDejeunerDiet');
        const dinnerDiet = document.getElementById('menuAiDinerDiet');
        this.menuAiRules = {
            season: document.getElementById('menuAiSeason')?.value || 'auto',
            diet: document.getElementById('menuAiDiet')?.value || '',
            allergies: document.getElementById('menuAiAllergies')?.value || '',
            prompt: document.getElementById('menuAiPrompt')?.value || '',
            slotDiets: {
                dejeuner: lunchDiet ? lunchDiet.value : (this.menuAiRules.slotDiets?.dejeuner || 'any'),
                diner: dinnerDiet ? dinnerDiet.value : (this.menuAiRules.slotDiets?.diner || 'any')
            }
        };
        this.saveData();
    }

    renderMenuAiPanel() {
        const season = document.getElementById('menuAiSeason');
        const diet = document.getElementById('menuAiDiet');
        const allergies = document.getElementById('menuAiAllergies');
        const prompt = document.getElementById('menuAiPrompt');
        const lunchDiet = document.getElementById('menuAiDejeunerDiet');
        const dinnerDiet = document.getElementById('menuAiDinerDiet');
        if (!season || !diet || !allergies || !prompt) return;
        season.value = this.menuAiRules.season || 'auto';
        diet.value = this.menuAiRules.diet || '';
        allergies.value = this.menuAiRules.allergies || '';
        prompt.value = this.menuAiRules.prompt || '';
        if (lunchDiet) lunchDiet.value = this.menuAiRules.slotDiets?.dejeuner || 'any';
        if (dinnerDiet) dinnerDiet.value = this.menuAiRules.slotDiets?.diner || 'any';
        this.renderMenuAiParticipants();
        this.renderMenuNutrition();
    }

    getMealParticipants(dayIndex, slot) {
        return this.members.filter(member => {
            if (member.alwaysCountForMeals) return true;
            if (slot !== 'dejeuner') return true;
            const status = this.getDayStatusFor(member, dayIndex);
            if (status === 'Sur site' || status === 'En sortie') return false;
            if (this.isSchoolStatus(status) && this.statusHasPart(status, 'Cantine')) return false;
            return true;
        });
    }

    getMealParticipantCount(dayIndex, slot) {
        return this.getMealParticipants(dayIndex, slot).length;
    }

    getMenuSharedRatio() {
        return 0.65;
    }

    getMemberSharedGoalRatio(dayIndex, memberIndex) {
        const attendedSlots = this.sharedMenuSlots.filter(slot =>
            this.getMealParticipants(dayIndex, slot).some(participant => this.members.indexOf(participant) === memberIndex)
        ).length;
        return this.getMenuSharedRatio() * attendedSlots / this.sharedMenuSlots.length;
    }

    getMemberNutritionGoals(member) {
        const goals = member?.nutritionGoals || {};
        return {
            calories: Number(goals.calories) || 0,
            proteinMin: Number(goals.proteinMin) || 0,
            carbsMin: Number(goals.carbsMin) || 0,
            fatMin: Number(goals.fatMin) || 0,
            fiberMin: Number(goals.fiberMin) || 0
        };
    }

    getPersonalNutritionForMember(dayIndex, memberIndex, personalMeals) {
        const totals = { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 };
        this.personalMenuSlots.forEach(slot => {
            const generated = personalMeals[this.getPersonalMealKey(dayIndex, memberIndex, slot)];
            const meal = generated || this.getPersonalMealForSlot(dayIndex, memberIndex, slot);
            const nutrition = meal?.nutrition;
            if (!nutrition) return;
            Object.keys(totals).forEach(key => {
                totals[key] += Number(nutrition[key]) || 0;
            });
        });
        return totals;
    }

    getDailyNutrition(dayIndex, memberIndex) {
        const totals = this.getPersonalNutritionForMember(dayIndex, memberIndex, this.menuPersonalMeals);
        if (!this.members[memberIndex]) return totals;
        this.sharedMenuSlots.forEach(slot => {
            const participants = this.getMealParticipants(dayIndex, slot);
            if (!participants.some(participant => this.members.indexOf(participant) === memberIndex)) return;
            const meal = this.getMenuMealForSlot(dayIndex, slot);
            const nutrition = this.getMealNutritionForMember(meal, memberIndex);
            if (!nutrition) return;
            Object.keys(totals).forEach(key => {
                totals[key] += Number(nutrition[key]) || 0;
            });
        });
        return totals;
    }

    getNutritionGoalDeficit(totals, goals, member = null) {
        let deficit = 0;
        if (goals.calories > 0) {
            const difference = totals.calories - goals.calories;
            const absoluteDifference = Math.abs(difference) / goals.calories;
            const excess = Math.max(0, difference) / goals.calories;
            deficit += absoluteDifference * 6 + excess * 8;
        }
        if (goals.proteinMin > 0) {
            const age = Number(member?.age) || 0;
            const proteinDifference = age > 0 && age < 18
                ? Math.abs(totals.protein - goals.proteinMin)
                : Math.max(0, goals.proteinMin - totals.protein);
            deficit += proteinDifference / goals.proteinMin * 4;
        }
        if (goals.carbsMin > 0) deficit += Math.max(0, goals.carbsMin - totals.carbs) / goals.carbsMin;
        if (goals.fatMin > 0) deficit += Math.max(0, goals.fatMin - totals.fat) / goals.fatMin;
        if (goals.fiberMin > 0) deficit += Math.max(0, goals.fiberMin - totals.fiber) / goals.fiberMin * 2;
        return deficit;
    }

    selectMenuCombo(options) {
        if (options.length === 0) return null;
        const bestDeficit = Math.min(...options.map(option => option.deficit));
        const tolerance = Math.max(1, bestDeficit * 0.1);
        return options
            .filter(option => option.deficit <= bestDeficit + tolerance)
            .sort((a, b) => b.score - a.score || a.deficit - b.deficit)[0];
    }

    mealMeetsNutritionGoals(totals, goals) {
        if (goals.calories > 0) {
            const tolerance = goals.calories * 0.05;
            if (totals.calories < goals.calories - tolerance || totals.calories > goals.calories + tolerance) return false;
        }
        return totals.protein >= goals.proteinMin &&
            totals.carbs >= goals.carbsMin &&
            totals.fat >= goals.fatMin &&
            totals.fiber >= goals.fiberMin;
    }

    renderMenuNutrition() {
        const container = document.getElementById('menuAiNutrition');
        if (!container) return;
        const membersWithGoals = this.members.map((member, index) => ({
            member,
            index,
            goals: this.getMemberNutritionGoals(member)
        })).filter(entry => Object.values(entry.goals).some(value => value > 0));
        if (membersWithGoals.length === 0) {
            container.innerHTML = '<p class="menu-ai-empty">Renseigne les objectifs dans Admin › Membres pour voir le contrôle quotidien.</p>';
            return;
        }
        container.innerHTML = this.daysOfWeek.map((day, dayIndex) => {
            const rows = membersWithGoals.map(entry => {
                const totals = this.getDailyNutrition(dayIndex, entry.index);
                const goals = entry.goals;
                const ok = this.mealMeetsNutritionGoals(totals, goals);
                const parts = [`${Math.round(totals.calories)}/${goals.calories || '—'} kcal`];
                if (goals.proteinMin > 0) parts.push(`P ${Math.round(totals.protein)}/${goals.proteinMin} g`);
                if (goals.carbsMin > 0) parts.push(`G ${Math.round(totals.carbs)}/${goals.carbsMin} g`);
                if (goals.fatMin > 0) parts.push(`L ${Math.round(totals.fat)}/${goals.fatMin} g`);
                if (goals.fiberMin > 0) parts.push(`F ${Math.round(totals.fiber)}/${goals.fiberMin} g`);
                return `
                    <div class="menu-ai-nutrition-row">
                        <span>${day} · ${this.escapeHtml(entry.member.name)}</span>
                        <span class="${ok ? 'success' : 'error'}">${parts.join(' · ')}</span>
                    </div>`;
            }).join('');
            return rows ? `<div class="menu-ai-nutrition-day">${rows}</div>` : '';
        }).join('');
    }

    renderMenuAiParticipants() {
        const container = document.getElementById('menuAiParticipants');
        if (!container) return;
        container.innerHTML = this.daysOfWeek.map((day, dayIndex) => {
            const lunch = this.getMealParticipants(dayIndex, 'dejeuner');
            const dinner = this.getMealParticipants(dayIndex, 'diner');
            const lunchNames = lunch.map(member => member.name).join(', ');
            const dinnerNames = dinner.map(member => member.name).join(', ');
            return `
                <div class="menu-ai-participant-row">
                    <span class="menu-ai-participant-day">${day}</span>
                    <span class="menu-ai-participant-count">Petit-déj. : par personne</span>
                    <span class="menu-ai-participant-count">Goûter : par personne</span>
                    <span class="menu-ai-participant-count" title="${this.escapeHtml(lunchNames)}">${lunch.length} au midi</span>
                    <span class="menu-ai-participant-count" title="${this.escapeHtml(dinnerNames)}">${dinner.length} au soir</span>
                </div>`;
        }).join('');
    }

    getMenuAiSeasonMonths() {
        const seasons = { printemps: [2, 3, 4], ete: [5, 6, 7], automne: [8, 9, 10], hiver: [11, 0, 1] };
        const monthToSeason = (monthIndex) => {
            const m = ((monthIndex % 12) + 12) % 12;
            if (m >= 2 && m <= 4) return 'printemps';
            if (m >= 5 && m <= 7) return 'ete';
            if (m >= 8 && m <= 10) return 'automne';
            return 'hiver';
        };
        const season = this.menuAiRules.season || 'auto';
        const target = seasons[season] ? season : monthToSeason(new Date().getMonth());
        return seasons[target].map(m => this.months[m]);
    }

    isMealInSeason(idea, seasonMonths) {
        return Array.isArray(idea.months) && idea.months.length > 0 && idea.months.some(month => seasonMonths.includes(month));
    }

    mealMatchesAudience(idea, member) {
        const audience = idea.audience || ['tous'];
        if (audience.includes('tous')) return true;
        const age = parseInt(member.age, 10) || 0;
        if (age > 0 && age < 18) return audience.includes('enfant');
        return audience.includes('adulte');
    }

    getMenuAiMeatTerms() {
        return [
            'viande', 'poulet', 'boeuf', 'boef', 'porc', 'veau', 'agneau', 'mouton', 'dinde', 'jambon',
            'lardon', 'saucisse', 'steak', 'bacon', 'chorizo', 'merguez', 'kefta', 'escalope', 'cote',
            'foie', 'lapin', 'canard', 'andouille', 'salami', 'pastrami'
        ];
    }

    getMenuAiFishTerms() {
        return [
            'poisson', 'saumon', 'thon', 'cabillaud', 'truite', 'sardine', 'maquereau', 'crevette', 'moule',
            'calamar', 'surimi', 'lotte', 'dorade', 'colin', 'anchois', 'fruits de mer', 'gambas', 'crabe',
            'langouste', 'homard'
        ];
    }

    getMenuAiVegetarianTerms() {
        return [...new Set([...this.getMenuAiMeatTerms(), ...this.getMenuAiFishTerms(), 'hache'])];
    }

    getMenuSlotDiet(slot) {
        return this.menuAiRules.slotDiets?.[slot] || 'any';
    }

    mealMatchesSlotDiet(meal, slot) {
        const diet = this.getMenuSlotDiet(slot);
        if (diet === 'meat') {
            return this.getMenuAiMeatTerms().some(term => this.mealMatchesTerm(meal, term));
        }
        if (diet === 'vegetarian') {
            return !this.getMenuAiVegetarianTerms().some(term => this.mealMatchesTerm(meal, term));
        }
        return true;
    }

    getMenuAiExcludedTerms() {
        const terms = [];
        const diet = this.normalizeText(this.menuAiRules.diet || '');
        if (diet.includes('vegetar')) {
            terms.push(...this.getMenuAiVegetarianTerms());
        }
        if (diet.includes('sans porc')) {
            terms.push('porc', 'jambon', 'lardon', 'bacon', 'chorizo');
        }
        [this.menuAiRules.diet, this.menuAiRules.allergies].forEach(text => {
            String(text || '').split(/[,;]/).forEach(term => {
                const normalized = this.normalizeText(term).trim();
                if (!normalized) return;
                terms.push(normalized);
                if (normalized === 'lactose' || normalized === 'produits laitiers') {
                    terms.push('fromage', 'beurre', 'crème', 'yaourt', 'feta', 'mozzarella', 'gruyère', 'parmesan', 'lait de vache');
                }
                if (normalized === 'gluten') {
                    terms.push('farine', 'pain', 'pâtes', 'semoule', 'boulgour', 'couscous');
                }
                if (normalized === 'crustacés' || normalized === 'crustaces') {
                    terms.push('crevette', 'crabe', 'langouste', 'gambas');
                }
            });
        });
        return terms;
    }

    getMenuAiPromptRules() {
        const excluded = [];
        const stopWords = ['avec', 'sans', 'pour', 'plutot', 'mais', 'et', 'ou', 'de', 'du', 'des', 'le', 'la', 'les', 'un', 'une', 'mon', 'ma', 'mes', 'ton', 'ta', 'tes', 'son', 'sa', 'ses', 'nous', 'vous', 'pas', 'veux', 'veut', 'voulais', 'voudrais', 'repas', 'menu', 'menus', 'jour', 'semaine', 'petit', 'dejeuner', 'diner', 'faites', 'faire', 'aime', 'aimer', 'aimez', 'ne', 'je', 'tu', 'il', 'elle', 'on'];
        let text = this.normalizeText(this.menuAiRules.prompt || '');
        const negationRegex = /(?:sans|pas de|evite|exclu\w*)\s+([^,;.]+)/g;
        let match;
        while ((match = negationRegex.exec(text)) !== null) {
            match[1].split(/\s+et\s+|,/).forEach(part => {
                const term = part.replace(/^(de|du|des|le|la|les)\s+/, '').trim();
                if (term) excluded.push(term);
            });
        }
        text = text.replace(negationRegex, ' ');
        const preferred = text.split(/[^a-z0-9]+/).filter(word =>
            word.length >= 3 && !stopWords.includes(word)
        );
        return { excluded, preferred: [...new Set(preferred)] };
    }

    getMemberDislikeTerms(member) {
        return String(member?.dislikes || '').split(/[,;]|\s+et\s+/).map(term =>
            this.normalizeText(term).replace(/^(de|du|des|le|la|les)\s+/, '').trim()
        ).filter(Boolean);
    }

    mealMatchesTerm(meal, term) {
        const normalizedTerm = this.normalizeText(term).trim();
        if (!normalizedTerm) return false;
        const haystack = this.normalizeText([meal.title || '', ...(meal.ingredients || [])].join(' '));
        const words = normalizedTerm.split(/\s+/).map(word => {
            const base = word.replace(/[sx]$/, '');
            const escaped = base.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            return `${escaped}(s|x|es)?`;
        });
        return new RegExp(`(^|[^a-z])${words.join('\\s+')}([^a-z]|$)`).test(haystack);
    }

    getGeneratedMealKey(dayIndex, slot) {
        return `${slot}:${dayIndex}`;
    }

    isPersonalMenuSlot(slot) {
        return this.personalMenuSlots.includes(slot);
    }

    getPersonalMealKey(dayIndex, memberIndex, slot) {
        return `${slot}:${dayIndex}:${memberIndex}`;
    }

    getPersonalMealTitle(dayIndex, memberIndex, slot) {
        const key = this.getPersonalMealKey(dayIndex, memberIndex, slot);
        return this.menuPersonalTitles[key] || this.menuPlan[slot]?.[dayIndex] || '';
    }

    getPersonalMealForSlot(dayIndex, memberIndex, slot) {
        const title = this.getPersonalMealTitle(dayIndex, memberIndex, slot);
        if (!title) return null;
        const key = this.getPersonalMealKey(dayIndex, memberIndex, slot);
        const manualMeal = this.manualMenuSelections?.personal?.[key];
        if (manualMeal?.title === title && manualMeal.meal) return manualMeal.meal;
        const generated = this.menuPersonalMeals[key];
        if (generated && generated.title === title) return generated;
        const sharedGenerated = this.menuGeneratedMeals[this.getGeneratedMealKey(dayIndex, slot)];
        if (sharedGenerated && sharedGenerated.title === title) return sharedGenerated;
        return this.getMealByTitle(title);
    }

    getMenuMealForSlot(dayIndex, slot) {
        const title = this.menuPlan[slot]?.[dayIndex];
        if (!title) return null;
        const key = this.getGeneratedMealKey(dayIndex, slot);
        const manualMeal = this.manualMenuSelections?.shared?.[key];
        if (manualMeal?.title === title && manualMeal.meal) return manualMeal.meal;
        const generated = this.menuGeneratedMeals[key];
        if (generated && generated.title === title) return generated;
        return this.getMealByTitle(title);
    }

    isGeneratedMealTitle(title) {
        const manualMeals = [
            ...Object.values(this.manualMenuSelections?.shared || {}),
            ...Object.values(this.manualMenuSelections?.personal || {})
        ].map(selection => selection?.meal).filter(Boolean);
        return [...Object.values(this.menuGeneratedMeals), ...Object.values(this.menuPersonalMeals), ...manualMeals]
            .some(meal => meal && meal.title === title);
    }

    roundMenuQuantity(quantity, suffix = '') {
        const unit = String(suffix).trim().toLowerCase();
        const isLargeUnit = /^(kg|l)\b/.test(unit);
        const rounded = isLargeUnit
            ? Math.round((quantity + Number.EPSILON) * 100) / 100
            : Math.round(quantity);
        if (quantity > 0 && rounded === 0) return isLargeUnit ? 0.01 : 1;
        return rounded;
    }

    formatMenuQuantity(quantity, suffix = '') {
        return String(this.roundMenuQuantity(quantity, suffix)).replace('.', ',');
    }

    scaleIngredientQuantity(ingredient, ratio) {
        const match = String(ingredient).match(/^(\d+(?:[.,]\d+)?)\s*(.*)$/);
        if (!match) return ingredient;
        const value = parseFloat(match[1].replace(',', '.')) * ratio;
        return `${this.formatMenuQuantity(value, match[2])} ${match[2]}`.trim();
    }

    scaleNutrition(nutrition, ratio) {
        const scaled = {};
        Object.keys(nutrition || {}).forEach(key => {
            scaled[key] = Math.round((Number(nutrition[key]) || 0) * ratio * 100) / 100;
        });
        return scaled;
    }

    scaleGeneratedMealPortion(meal, ratio) {
        if (!meal?.generated || !Number.isFinite(ratio) || ratio <= 0) return;
        meal.ingredients = (meal.ingredients || []).map(ingredient => this.scaleIngredientQuantity(ingredient, ratio));
        meal.nutrition = this.scaleNutrition(meal.nutrition || {}, ratio);
        meal.portionRatio = Math.round((meal.portionRatio || 1) * ratio * 100) / 100;
    }

    getRelativeMealPortionRatio(meal, memberIndex) {
        const ratio = Number(meal?.portionRatios?.[memberIndex]);
        return Number.isFinite(ratio) && ratio > 0 ? ratio : 1;
    }

    getAbsoluteMealPortionRatio(meal, memberIndex) {
        return (Number(meal?.portionRatio) || 1) * this.getRelativeMealPortionRatio(meal, memberIndex);
    }

    getMealNutritionForMember(meal, memberIndex) {
        if (!meal?.nutrition || !meal.generated) return meal?.nutrition || null;
        const ratio = this.getRelativeMealPortionRatio(meal, memberIndex);
        return ratio === 1 ? meal.nutrition : this.scaleNutrition(meal.nutrition, ratio);
    }

    getMealForMemberPortion(meal, memberIndex) {
        const ratio = this.getRelativeMealPortionRatio(meal, memberIndex);
        if (ratio === 1) return meal;
        return {
            ...meal,
            ingredients: (meal.ingredients || []).map(ingredient => this.scaleIngredientQuantity(ingredient, ratio)),
            portionRatio: this.getAbsoluteMealPortionRatio(meal, memberIndex)
        };
    }

    getSharedNutritionForMember(dayIndex, memberIndex) {
        const totals = { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 };
        this.sharedMenuSlots.forEach(slot => {
            const participants = this.getMealParticipants(dayIndex, slot);
            if (!participants.some(participant => this.members.indexOf(participant) === memberIndex)) return;
            const meal = this.getMenuMealForSlot(dayIndex, slot);
            const nutrition = this.getMealNutritionForMember(meal, memberIndex);
            if (!nutrition) return;
            Object.keys(totals).forEach(key => {
                totals[key] += Number(nutrition[key]) || 0;
            });
        });
        return totals;
    }

    getSharedCaloriesForMember(dayIndex, memberIndex) {
        return this.getSharedNutritionForMember(dayIndex, memberIndex).calories;
    }

    getPersonalPortionRatio(sharedTotals, personalNutrition, goals) {
        const personalCalories = personalNutrition.reduce((total, nutrition) =>
            total + (Number(nutrition?.calories) || 0), 0);
        if (personalCalories <= 0 || goals.calories <= 0) return 1;
        const sharedCalories = Number(sharedTotals?.calories) || 0;
        const desiredRatio = Math.max(0.05, (goals.calories - sharedCalories) / personalCalories);
        let ratio = desiredRatio;
        const macroGoals = { protein: 'proteinMin', carbs: 'carbsMin', fat: 'fatMin', fiber: 'fiberMin' };
        Object.entries(macroGoals).forEach(([key, goalKey]) => {
            const minimum = Number(goals[goalKey]) || 0;
            const personalAmount = personalNutrition.reduce((total, nutrition) =>
                total + (Number(nutrition?.[key]) || 0), 0);
            if (minimum <= 0 || personalAmount <= 0) return;
            const required = (minimum - (Number(sharedTotals?.[key]) || 0)) / personalAmount;
            if (required > 0) ratio = Math.max(ratio, required * 1.001);
        });
        const maximumRatio = (goals.calories * 1.049 - sharedCalories) / personalCalories;
        if (maximumRatio < desiredRatio) return Math.max(0.05, desiredRatio);
        return Math.max(0.05, Math.min(ratio, maximumRatio));
    }

    getSharedComboPortionRatios(combo, membersWithGoals) {
        const sharedRatio = this.getMenuSharedRatio();
        const emptyNutrition = () => ({ calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 });
        const ratios = {};
        membersWithGoals.forEach(entry => {
            if (entry.goals.calories <= 0) {
                ratios[entry.index] = 1;
                return;
            }
            const fixedPersonal = entry.fixedPersonal || emptyNutrition();
            const fixedPersonalMealCount = Number(entry.fixedPersonalMealCount) || 0;
            const effectiveSharedRatio = fixedPersonalMealCount === this.personalMenuSlots.length
                ? 1
                : (entry.sharedRatio ?? sharedRatio);
            const generated = emptyNutrition();
            const fixedShared = emptyNutrition();
            combo.forEach(candidate => {
                if (!candidate.participantIndexes.includes(entry.index)) return;
                const target = candidate.manual ? fixedShared : generated;
                Object.keys(target).forEach(key => {
                    target[key] += Number(candidate.idea?.nutrition?.[key]) || 0;
                });
            });
            if (generated.calories <= 0) {
                ratios[entry.index] = 1;
                return;
            }
            const sharedCalorieGoal = Math.max(0,
                (entry.goals.calories - fixedPersonal.calories) * effectiveSharedRatio
            );
            const targetSharedCalories = Math.max(0, sharedCalorieGoal - fixedShared.calories);
            let ratio = Math.min(1, targetSharedCalories / generated.calories);
            const age = Number(entry.age) || 0;
            if (age > 0 && age < 18 && entry.goals.proteinMin > 0 && generated.protein > 0 && sharedCalorieGoal > 0) {
                const sharedProteinGoal = Math.max(0,
                    entry.goals.proteinMin - (Number(fixedPersonal.protein) || 0)
                ) * effectiveSharedRatio;
                const remainingProtein = Math.max(0, sharedProteinGoal - (Number(fixedShared.protein) || 0));
                const proteinRatio = Math.max(0.05, remainingProtein / generated.protein);
                ratio = Math.min(ratio, proteinRatio);
            }
            ratios[entry.index] = Math.max(0.05, ratio);
        });
        return ratios;
    }

    getSharedComboPortionRatio(combo, membersWithGoals) {
        const ratios = Object.values(this.getSharedComboPortionRatios(combo, membersWithGoals));
        return ratios.length > 0 ? Math.max(0.05, Math.min(...ratios)) : 1;
    }

    adjustMenuPortionsToCalories() {
        const emptyNutrition = () => ({ calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 });
        const addNutrition = (target, nutrition, ratio = 1) => {
            Object.keys(target).forEach(key => {
                target[key] += (Number(nutrition?.[key]) || 0) * ratio;
            });
            return target;
        };
        const subtractNutrition = (all, generated) => {
            const fixed = emptyNutrition();
            Object.keys(fixed).forEach(key => {
                fixed[key] = (Number(all?.[key]) || 0) - (Number(generated?.[key]) || 0);
            });
            return fixed;
        };
        const getGeneratedPersonalNutrition = (dayIndex, memberIndex) => {
            const totals = emptyNutrition();
            this.personalMenuSlots.forEach(slot => {
                const meal = this.menuPersonalMeals[this.getPersonalMealKey(dayIndex, memberIndex, slot)];
                if (!meal?.generated) return;
                addNutrition(totals, meal.nutrition);
            });
            return totals;
        };
        const getFixedPersonalNutrition = (dayIndex, memberIndex) => subtractNutrition(
            this.getPersonalNutritionForMember(dayIndex, memberIndex, this.menuPersonalMeals),
            getGeneratedPersonalNutrition(dayIndex, memberIndex)
        );

        this.daysOfWeek.forEach((_, dayIndex) => {
            const ratioEntries = this.members.map((member, index) => {
                const fixedPersonalMealCount = this.personalMenuSlots.filter(slot => {
                    const key = this.getPersonalMealKey(dayIndex, index, slot);
                    return this.getPersonalMealTitle(dayIndex, index, slot) && !this.menuPersonalMeals[key]?.generated;
                }).length;
                return {
                    index,
                    age: Number(member.age) || 0,
                    goals: this.getMemberNutritionGoals(member),
                    sharedRatio: this.getMemberSharedGoalRatio(dayIndex, index),
                    fixedPersonal: getFixedPersonalNutrition(dayIndex, index),
                    fixedPersonalMealCount
                };
            }).filter(entry => entry.goals.calories > 0);
            if (ratioEntries.length === 0) return;

            const fixedPersonalByMember = {};
            ratioEntries.forEach(entry => {
                fixedPersonalByMember[entry.index] = entry.fixedPersonal;
            });
            const combo = this.sharedMenuSlots.map(slot => {
                const meal = this.getMenuMealForSlot(dayIndex, slot);
                if (!meal) return null;
                const participants = this.getMealParticipants(dayIndex, slot);
                return {
                    idea: { nutrition: meal.nutrition || {} },
                    manual: !meal.generated,
                    participantIndexes: participants.map(participant => this.members.indexOf(participant))
                };
            }).filter(Boolean);
            const targetRatios = this.getSharedComboPortionRatios(combo, ratioEntries);
            const activeMemberIndexes = new Set();
            combo.forEach(candidate => {
                if (candidate.manual) return;
                candidate.participantIndexes.forEach(index => activeMemberIndexes.add(index));
            });
            const activeRatios = Object.entries(targetRatios)
                .filter(([index]) => activeMemberIndexes.has(Number(index)))
                .map(([, ratio]) => ratio);
            const globalRatio = activeRatios.length > 0
                ? Math.max(0.05, Math.min(1, Math.max(...activeRatios)))
                : 1;
            const sharedMeals = this.sharedMenuSlots
                .map(slot => this.menuGeneratedMeals[this.getGeneratedMealKey(dayIndex, slot)])
                .filter(meal => meal?.generated);
            sharedMeals.forEach(meal => this.scaleGeneratedMealPortion(meal, globalRatio));
            const relativeRatios = {};
            this.members.forEach((_, memberIndex) => {
                relativeRatios[memberIndex] = Number.isFinite(targetRatios[memberIndex])
                    ? targetRatios[memberIndex] / globalRatio
                    : 1;
            });
            sharedMeals.forEach(meal => {
                meal.portionRatios = { ...relativeRatios };
            });

            this.members.forEach((member, memberIndex) => {
                const goals = this.getMemberNutritionGoals(member);
                if (goals.calories <= 0) return;
                const personalMeals = this.personalMenuSlots
                    .map(slot => this.menuPersonalMeals[this.getPersonalMealKey(dayIndex, memberIndex, slot)])
                    .filter(meal => meal?.generated);
                const personalCalories = personalMeals.reduce((total, meal) =>
                    total + (Number(meal.nutrition?.calories) || 0), 0);
                if (personalCalories <= 0) return;
                const fixedPersonal = fixedPersonalByMember[memberIndex] || getFixedPersonalNutrition(dayIndex, memberIndex);
                const sharedTotals = emptyNutrition();
                addNutrition(sharedTotals, this.getSharedNutritionForMember(dayIndex, memberIndex));
                addNutrition(sharedTotals, fixedPersonal);
                const ratio = this.getPersonalPortionRatio(sharedTotals, personalMeals.map(meal => meal.nutrition || {}), goals);
                personalMeals.forEach(meal => this.scaleGeneratedMealPortion(meal, ratio));
            });
        });
    }

    getShoppingIngredientParts(suffix) {
        const units = [
            'cuillère à soupe', 'cuillère à café', 'cuillères à soupe', 'cuillères à café',
            'c. à soupe', 'c. à café', 'pièce(s)', 'boîte(s)', 'brique(s)', 'bouteille(s)',
            'barquette(s)', 'paquet(s)', 'sachet(s)', 'pincée(s)', 'tranche(s)', 'tranches', 'tranche',
            'filet(s)', 'filets', 'filet', 'botte(s)', 'bottes', 'botte', 'bouteilles', 'bouteille', 'boîtes', 'boîte',
            'briques', 'brique', 'barquettes', 'barquette', 'paquets', 'paquet', 'sachets', 'sachet',
            'pots', 'pot', 'tasses', 'tasse', 'pincées', 'pincée', 'pièces', 'pièce', 'unités', 'unité',
            'kg', 'mg', 'cl', 'ml', 'g', 'l'
        ];
        const lower = suffix.toLowerCase();
        const unit = [...units].sort((a, b) => b.length - a.length).find(candidate => {
            const candidateLower = candidate.toLowerCase();
            return lower.startsWith(candidateLower) &&
                (lower.length === candidateLower.length || /\s/.test(lower[candidateLower.length]));
        });
        if (!unit) return { unit: '', label: suffix };
        const label = suffix.slice(unit.length).trim()
            .replace(/^(?:(?:de|des|du)\s+)?(?:d['’]|l['’]|le\s+|la\s+|les\s+)?/i, '')
            .trim();
        return { unit, label };
    }

    parseShoppingIngredient(ingredient) {
        const match = String(ingredient).trim().match(/^(\d+(?:[.,]\d+)?)\s*(.+)$/);
        if (!match) return null;
        const suffix = match[2].trim();
        if (!suffix || suffix.startsWith('/')) return null;
        return {
            quantity: parseFloat(match[1].replace(',', '.')),
            suffix,
            ...this.getShoppingIngredientParts(suffix),
            key: this.normalizeText(suffix).replace(/\s+/g, ' ').trim()
        };
    }

    formatShoppingQuantity(quantity) {
        const rounded = Math.round((quantity + Number.EPSILON) * 100) / 100;
        return String(rounded).replace('.', ',');
    }

    formatShoppingIngredient(quantity, suffix) {
        quantity = this.roundMenuQuantity(quantity, suffix);
        const formatted = this.formatMenuQuantity(quantity, suffix);
        if (quantity <= 1 || !Number.isInteger(quantity)) return `${formatted} ${suffix}`;
        if (/^[a-zA-ZÀ-ÿ]+\(s\)/.test(suffix)) return `${formatted} ${suffix}`;
        const countableUnit = suffix.match(/^(tranches?|filets?|bott(e|es)|pots?|bouteilles?|boîtes?|paquets?|sachets?|tasses?|pincées?)\b/i);
        if (countableUnit && !/(s|x)$/i.test(countableUnit[1])) {
            return `${formatted} ${countableUnit[1]}s${suffix.slice(countableUnit[1].length)}`;
        }
        if (/^(kg|mg|g|cl|ml|l)\b/i.test(suffix) || /^(c\.|cuill)/i.test(suffix)) {
            return `${formatted} ${suffix}`;
        }
        const match = suffix.match(/^([a-zA-ZÀ-ÿŒœÆæ]+)(.*)$/);
        if (!match || /(s|x)$/i.test(match[1])) return `${formatted} ${suffix}`;
        const word = match[1];
        let plural = `${word}s`;
        if (/ou$/i.test(word)) plural = `${word.slice(0, -2)}x`;
        else if (/(eau|au|eu)$/i.test(word)) plural = `${word}x`;
        return `${formatted} ${plural}${match[2]}`;
    }

    normalizeStockLabel(value) {
        const normalized = this.normalizeText(String(value || '').replace(/\([^)]*\)/g, ' '))
            .replace(/[^a-z0-9]+/g, ' ')
            .trim();
        const words = normalized.split(' ').filter(Boolean).map(word => {
            if (word === 'pois' || word === 'gras') return word;
            if (word.length > 3 && /[sx]$/.test(word)) return word.slice(0, -1);
            return word;
        });
        return words.join(' ')
            .replace(/^compote de .*$/, 'compote')
            .replace(/^fruit de saison$/, 'fruit')
            .replace(/^legume de saison$/, 'legume');
    }

    getStockUnitInfo(unit) {
        const compact = this.normalizeText(unit || '').replace(/[^a-z0-9]/g, '');
        const groups = [
            { group: 'weight', factor: 1, units: ['g', 'gramme', 'grammes'] },
            { group: 'weight', factor: 1000, units: ['kg', 'kilogramme', 'kilogrammes'] },
            { group: 'weight', factor: 0.001, units: ['mg', 'milligramme', 'milligrammes'] },
            { group: 'volume', factor: 1, units: ['ml', 'millilitre', 'millilitres'] },
            { group: 'volume', factor: 10, units: ['cl', 'centilitre', 'centilitres'] },
            { group: 'volume', factor: 1000, units: ['l', 'litre', 'litres'] },
            { group: 'count:piece', factor: 1, units: ['', 'piece', 'pieces', 'unite', 'unites'] },
            { group: 'count:boite', factor: 1, units: ['boite', 'boites'] },
            { group: 'count:brique', factor: 1, units: ['brique', 'briques'] },
            { group: 'count:bouteille', factor: 1, units: ['bouteille', 'bouteilles'] },
            { group: 'count:barquette', factor: 1, units: ['barquette', 'barquettes'] },
            { group: 'count:paquet', factor: 1, units: ['paquet', 'paquets'] },
            { group: 'count:sachet', factor: 1, units: ['sachet', 'sachets'] },
            { group: 'count:pot', factor: 1, units: ['pot', 'pots'] },
            { group: 'count:tasse', factor: 1, units: ['tasse', 'tasses'] },
            { group: 'count:pincee', factor: 1, units: ['pincee', 'pincees'] },
            { group: 'count:tranche', factor: 1, units: ['tranche', 'tranches'] },
            { group: 'count:filet', factor: 1, units: ['filet', 'filets'] },
            { group: 'count:botte', factor: 1, units: ['botte', 'bottes'] },
            { group: 'volume', factor: 15, units: ['casoupe', 'cuillereasoupe'] },
            { group: 'volume', factor: 5, units: ['cacafe', 'cuillereacafe'] }
        ];
        const match = groups.find(entry => entry.units.includes(compact));
        return match ? { group: match.group, factor: match.factor } : { group: `unit:${compact}`, factor: 1 };
    }

    convertStockQuantity(quantity, fromUnit, toUnit) {
        const value = Number(quantity);
        if (!Number.isFinite(value)) return null;
        const from = this.getStockUnitInfo(fromUnit);
        const to = this.getStockUnitInfo(toUnit);
        if (from.group !== to.group) return null;
        return value * from.factor / to.factor;
    }

    getUsableStockEntries() {
        return (Array.isArray(this.foods) ? this.foods : [])
            .filter(food => food && Number(food.quantity) > 0)
            .map((food, index) => ({
                food,
                index,
                remaining: Number(food.quantity),
                expiry: this.getExpiryInfo(food)
            }))
            .filter(entry => entry.expiry.status !== 'expired');
    }

    getStockEntriesForParts(parts, stockEntries, ignoreUnit = false) {
        const label = this.normalizeStockLabel(parts?.label || '');
        if (!label) return [];
        const unitGroup = this.getStockUnitInfo(parts?.unit || '').group;
        return stockEntries.filter(entry =>
            entry.remaining > 0 &&
            this.normalizeStockLabel(entry.food.name) === label &&
            (ignoreUnit || this.getStockUnitInfo(entry.food.unit).group === unitGroup)
        ).sort((a, b) => {
            const aDays = a.expiry.daysLeft === null ? Infinity : a.expiry.daysLeft;
            const bDays = b.expiry.daysLeft === null ? Infinity : b.expiry.daysLeft;
            return aDays - bDays;
        });
    }

    getMenuStockScore(idea, dayIndex, stockEntries = this.getUsableStockEntries()) {
        const ingredients = Array.isArray(idea?.ingredients) ? idea.ingredients : [];
        if (ingredients.length === 0 || stockEntries.length === 0) return 0;
        const dayFactor = Math.max(1, 7 - (Number(dayIndex) || 0));
        let coverage = 0;
        let urgency = 0;
        ingredients.forEach(ingredient => {
            const parsed = this.parseShoppingIngredient(ingredient);
            const parts = parsed || this.getShoppingIngredientParts(String(ingredient));
            const required = parsed?.quantity || 1;
            const matches = this.getStockEntriesForParts(parts, stockEntries, !parsed);
            if (matches.length === 0) return;
            if (!parsed) {
                coverage += 1;
            } else {
                const available = matches.reduce((total, entry) => {
                    const converted = this.convertStockQuantity(entry.remaining, entry.food.unit, parts.unit);
                    return total + (converted || 0);
                }, 0);
                coverage += Math.min(1, available / required);
            }
            matches.forEach(entry => {
                const daysLeft = entry.expiry.daysLeft;
                if (daysLeft !== null && daysLeft <= 7) {
                    urgency += (8 - daysLeft) * dayFactor;
                }
            });
        });
        return (coverage / ingredients.length) * 6 + Math.min(6, urgency * 0.08);
    }

    getScaledIngredientsForSlot(dayIndex, slot, meal) {
        const ingredients = Array.isArray(meal?.ingredients) ? meal.ingredients : [];
        if (!meal?.generated) return ingredients;
        const participants = this.getMealParticipants(dayIndex, slot);
        if (participants.length === 0) return [];
        const baseServings = parseInt(meal.baseServings, 10) || 4;
        const relativeServings = participants.reduce((total, participant) => {
            const memberIndex = this.members.indexOf(participant);
            return total + this.getRelativeMealPortionRatio(meal, memberIndex);
        }, 0);
        return ingredients.map(ingredient => this.scaleIngredientQuantity(ingredient, relativeServings / baseServings));
    }

    getMarkdownMenuRecipes() {
        return Array.isArray(globalThis.MARKDOWN_MENU_RECIPES) ? globalThis.MARKDOWN_MENU_RECIPES : [];
    }

    withMarkdownRecipes(ideas, slot) {
        const titles = new Set(ideas.map(idea => this.normalizeText(idea.title)));
        const imported = this.getMarkdownMenuRecipes().filter(recipe =>
            this.mealMatchesSlot(recipe, slot) && !titles.has(this.normalizeText(recipe.title))
        );
        return [...ideas, ...imported];
    }

    getLocalMenuIdeas(slot = '') {
        if (slot === 'petitDejeuner') return this.getLocalBreakfastIdeas();
        if (slot === 'gouter') return this.getLocalSnackIdeas();
        const nutritionByTitle = {
            'Dinde, quinoa et carottes': { calories: 560, protein: 45, carbs: 55, fat: 16, fiber: 8 },
            'Saumon, lentilles et épinards': { calories: 600, protein: 35, carbs: 45, fat: 25, fiber: 10 },
            'Omelette, pommes de terre et épinards': { calories: 500, protein: 25, carbs: 55, fat: 20, fiber: 8 },
            'Curry de lentilles corail et riz': { calories: 550, protein: 20, carbs: 80, fat: 15, fiber: 15 },
            'Maquereau, pommes de terre et haricots verts': { calories: 600, protein: 35, carbs: 50, fat: 25, fiber: 8 },
            'Poulet rôti, riz et carottes': { calories: 650, protein: 45, carbs: 70, fat: 18, fiber: 6 },
            'Poulet, quinoa et brocoli': { calories: 550, protein: 45, carbs: 50, fat: 15, fiber: 7 },
            'Salade de lentilles et skyr': { calories: 400, protein: 25, carbs: 45, fat: 10, fiber: 12 },
            'Poisson blanc, riz et légumes': { calories: 500, protein: 40, carbs: 65, fat: 12, fiber: 6 },
            'Bœuf mijoté, pommes de terre et carottes': { calories: 700, protein: 40, carbs: 65, fat: 30, fiber: 7 },
            'Chili con carne et riz': { calories: 650, protein: 35, carbs: 75, fat: 20, fiber: 10 },
            'Saumon au four, quinoa et brocoli': { calories: 600, protein: 35, carbs: 55, fat: 25, fiber: 7 },
            'Curry de crevettes et riz': { calories: 550, protein: 30, carbs: 65, fat: 18, fiber: 4 },
            'Gratin de pâtes au fromage': { calories: 650, protein: 25, carbs: 80, fat: 25, fiber: 4 },
            'Salade de lentilles et feta': { calories: 450, protein: 20, carbs: 50, fat: 18, fiber: 12 },
            'Omelette aux légumes et pain': { calories: 450, protein: 25, carbs: 35, fat: 25, fiber: 5 },
            'Curry de pois chiches et riz': { calories: 550, protein: 18, carbs: 80, fat: 18, fiber: 12 },
            'Chili sin carne et riz': { calories: 600, protein: 22, carbs: 85, fat: 15, fiber: 18 },
            'Pâtes à la tomate et basilic': { calories: 500, protein: 15, carbs: 90, fat: 12, fiber: 6 },
            'Riz cantonais aux légumes': { calories: 550, protein: 20, carbs: 75, fat: 18, fiber: 6 },
            'Soupe de légumes et pain complet': { calories: 350, protein: 10, carbs: 55, fat: 8, fiber: 10 },
            'Tortillas de pois chiches et crudités': { calories: 500, protein: 18, carbs: 65, fat: 18, fiber: 10 },
            'Porc laqué et riz': { calories: 700, protein: 40, carbs: 70, fat: 30, fiber: 4 },
            'Jambon, pommes de terre et haricots verts': { calories: 600, protein: 35, carbs: 60, fat: 25, fiber: 8 },
            'Ratatouille et riz': { calories: 450, protein: 10, carbs: 70, fat: 12, fiber: 8 },
            'Salade de tomates et mozzarella': { calories: 350, protein: 18, carbs: 20, fat: 22, fiber: 3 },
            'Gratin de courge et quinoa': { calories: 550, protein: 20, carbs: 65, fat: 22, fiber: 9 },
            'Chou farci et pommes de terre': { calories: 650, protein: 35, carbs: 60, fat: 28, fiber: 8 }
        };
        const seasonByTitle = {
            'Dinde, quinoa et carottes': ['Septembre', 'Octobre', 'Novembre', 'Décembre', 'Janvier', 'Février'],
            'Saumon, lentilles et épinards': ['Septembre', 'Octobre', 'Novembre', 'Décembre', 'Janvier', 'Février'],
            'Omelette, pommes de terre et épinards': ['Septembre', 'Octobre', 'Novembre', 'Décembre', 'Janvier', 'Février'],
            'Curry de lentilles corail et riz': ['Septembre', 'Octobre', 'Novembre', 'Décembre', 'Janvier', 'Février'],
            'Maquereau, pommes de terre et haricots verts': ['Septembre', 'Octobre', 'Novembre', 'Décembre', 'Janvier', 'Février'],
            'Poulet rôti, riz et carottes': ['Octobre', 'Novembre', 'Décembre', 'Janvier', 'Février', 'Mars'],
            'Poulet, quinoa et brocoli': ['Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre', 'Janvier', 'Février'],
            'Salade de lentilles et skyr': ['Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre', 'Janvier', 'Février'],
            'Poisson blanc, riz et légumes': ['Mars', 'Avril', 'Mai', 'Septembre', 'Octobre', 'Novembre', 'Décembre', 'Janvier', 'Février'],
            'Bœuf mijoté, pommes de terre et carottes': ['Septembre', 'Octobre', 'Novembre', 'Décembre', 'Janvier', 'Février'],
            'Chili con carne et riz': ['Septembre', 'Octobre', 'Novembre', 'Décembre', 'Janvier', 'Février'],
            'Saumon au four, quinoa et brocoli': ['Mars', 'Avril', 'Mai', 'Septembre', 'Octobre'],
            'Curry de crevettes et riz': ['Juin', 'Juillet', 'Août'],
            'Gratin de pâtes au fromage': ['Septembre', 'Octobre', 'Novembre', 'Décembre', 'Janvier', 'Février'],
            'Salade de lentilles et feta': ['Mars', 'Avril', 'Mai', 'Juin', 'Juillet'],
            'Omelette aux légumes et pain': ['Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août'],
            'Curry de pois chiches et riz': ['Septembre', 'Octobre', 'Novembre', 'Décembre', 'Janvier', 'Février'],
            'Chili sin carne et riz': ['Septembre', 'Octobre', 'Novembre', 'Décembre', 'Janvier', 'Février'],
            'Pâtes à la tomate et basilic': ['Juin', 'Juillet', 'Août', 'Septembre'],
            'Riz cantonais aux légumes': ['Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août'],
            'Soupe de légumes et pain complet': ['Septembre', 'Octobre', 'Novembre', 'Décembre', 'Janvier', 'Février'],
            'Tortillas de pois chiches et crudités': ['Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août'],
            'Porc laqué et riz': ['Octobre', 'Novembre', 'Décembre', 'Janvier', 'Février'],
            'Jambon, pommes de terre et haricots verts': ['Juin', 'Juillet', 'Août', 'Septembre'],
            'Ratatouille et riz': ['Juin', 'Juillet', 'Août', 'Septembre'],
            'Salade de tomates et mozzarella': ['Mai', 'Juin', 'Juillet', 'Août', 'Septembre'],
            'Gratin de courge et quinoa': ['Septembre', 'Octobre', 'Novembre', 'Décembre', 'Janvier', 'Février'],
            'Chou farci et pommes de terre': ['Octobre', 'Novembre', 'Décembre', 'Janvier', 'Février', 'Mars']
        };
        const idea = (title, ingredients, months = [], steps = []) => ({
            title,
            baseServings: 4,
            months: months.length > 0 ? months : (seasonByTitle[title] || []),
            ingredients,
            steps,
            nutrition: nutritionByTitle[title] || { calories: 500, protein: 20, carbs: 60, fat: 15, fiber: 5 }
        });
        return [
            idea('Dinde, quinoa et carottes', ['500 g de dinde', '300 g de quinoa', '500 g de carottes']),
            idea('Saumon, lentilles et épinards', ['300 g de saumon', '400 g de lentilles', '300 g d’épinards']),
            idea('Omelette, pommes de terre et épinards', ['6 œufs', '600 g de pommes de terre', '300 g d’épinards', '2 tranches de pain complet']),
            idea('Curry de lentilles corail et riz', ['400 g de lentilles corail', '300 g de riz', '400 ml de lait de coco', '300 g de carottes']),
            idea('Maquereau, pommes de terre et haricots verts', ['4 filets de maquereau', '600 g de pommes de terre', '400 g de haricots verts']),
            idea('Poulet rôti, riz et carottes', ['1 poulet (1,2 kg)', '300 g de riz', '500 g de carottes', '2 c. à soupe d\'huile'], [], ['Faire rôtir le poulet et cuire le riz et les carottes.']),
            idea('Poulet, quinoa et brocoli', ['500 g de poulet', '300 g de quinoa', '500 g de brocoli'], [], ['Cuire le poulet au four et servir avec le quinoa et le brocoli.']),
            idea('Salade de lentilles et skyr', ['400 g de lentilles vertes', '150 g de skyr', '1 concombre'], [], ['Mélanger les lentilles, le skyr et le concombre.']),
            idea('Poisson blanc, riz et légumes', ['4 filets de poisson blanc', '300 g de riz', '500 g de légumes de saison'], [], ['Cuire le poisson et servir avec le riz et les légumes.']),
            idea('Bœuf mijoté, pommes de terre et carottes', ['600 g de bœuf', '800 g de pommes de terre', '400 g de carottes'], [], ['Mijoter la viande avec les légumes jusqu\'à tendreté.']),
            idea('Chili con carne et riz', ['500 g de bœuf haché', '400 g de haricots rouges', '300 g de riz', '400 g de tomates concassées'], [], ['Faire revenir la viande, ajouter les haricots et les tomates, puis servir avec le riz.']),
            idea('Saumon au four, quinoa et brocoli', ['4 filets de saumon', '300 g de quinoa', '500 g de brocoli'], [], ['Cuire le saumon au four et servir avec le quinoa et le brocoli.']),
            idea('Curry de crevettes et riz', ['400 g de crevettes', '400 ml de lait de coco', '300 g de riz'], [], ['Faire chauffer le lait de coco avec les crevettes et servir avec le riz.']),
            idea('Gratin de pâtes au fromage', ['400 g de pâtes', '200 g de gruyère', '20 cl de crème'], [], ['Mélanger les pâtes, le fromage et la crème, puis gratiner au four.']),
            idea('Salade de lentilles et feta', ['400 g de lentilles vertes', '200 g de feta', '1 concombre'], [], ['Mélanger les lentilles, le concombre et la feta.']),
            idea('Omelette aux légumes et pain', ['8 œufs', '2 courgettes', '4 tranches de pain'], [], ['Cuire les courgettes, ajouter les œufs battus et servir avec le pain.']),
            idea('Curry de pois chiches et riz', ['400 g de pois chiches', '400 ml de lait de coco', '300 g de riz'], [], ['Mijoter les pois chiches dans le lait de coco et servir avec le riz.']),
            idea('Chili sin carne et riz', ['400 g de haricots rouges', '400 g de haricots noirs', '300 g de riz', '400 g de tomates concassées'], [], ['Mijoter les haricots avec les tomates et servir avec le riz.']),
            idea('Pâtes à la tomate et basilic', ['400 g de pâtes', '800 g de tomates', '1 botte de basilic'], [], ['Cuire les pâtes et préparer une sauce avec les tomates et le basilic.']),
            idea('Riz cantonais aux légumes', ['300 g de riz', '4 œufs', '300 g de petits pois', '2 carottes'], [], ['Faire sauter les légumes avec les œufs et le riz cuit.']),
            idea('Soupe de légumes et pain complet', ['4 carottes', '2 poireaux', '2 pommes de terre', '4 tranches de pain complet'], [], ['Cuire les légumes dans l\'eau, mixer et servir avec le pain complet.']),
            idea('Tortillas de pois chiches et crudités', ['400 g de pois chiches', '4 tortillas', '2 tomates', '1 laitue'], [], ['Garnir les tortillas de pois chiches et de crudités.']),
            idea('Porc laqué et riz', ['600 g de porc', '300 g de riz', '2 c. à soupe de miel'], [], ['Cuire le porc avec le miel et servir avec le riz.']),
            idea('Jambon, pommes de terre et haricots verts', ['400 g de jambon', '800 g de pommes de terre', '500 g de haricots verts'], [], ['Cuire les pommes de terre et les haricots verts, puis servir avec le jambon.']),
            idea('Ratatouille et riz', ['2 courgettes', '2 aubergines', '4 tomates', '300 g de riz'], ['Juin', 'Juillet', 'Août', 'Septembre'], ['Cuire les légumes en ratatouille et servir avec le riz.']),
            idea('Salade de tomates et mozzarella', ['4 tomates', '250 g de mozzarella', '1 botte de basilic'], ['Mai', 'Juin', 'Juillet', 'Août', 'Septembre'], ['Couper les tomates et la mozzarella, ajouter le basilic.']),
            idea('Gratin de courge et quinoa', ['1 courge butternut', '300 g de quinoa', '200 g de gruyère'], ['Septembre', 'Octobre', 'Novembre', 'Décembre', 'Janvier', 'Février'], ['Cuire la courge et le quinoa, mélanger avec le gruyère et gratiner.']),
            idea('Chou farci et pommes de terre', ['1 chou vert', '400 g de bœuf haché', '800 g de pommes de terre'], ['Octobre', 'Novembre', 'Décembre', 'Janvier', 'Février', 'Mars'], ['Farcis et cuire le chou, servir avec les pommes de terre.'])
        ];
    }

    getLocalBreakfastIdeas() {
        const seasonByTitle = {
            'Porridge au lait d’amande, skyr et fruit de saison': ['Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre'],
            'Œufs sur le plat, fruit, skyr et graines de chia': ['Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre'],
            'Yaourt grec, banane et flocons d’avoine': ['Septembre', 'Octobre', 'Novembre', 'Décembre', 'Janvier', 'Février'],
            'Tartines de pain complet, fromage et fruit': ['Mars', 'Avril', 'Mai', 'Juin', 'Juillet'],
            'Smoothie au lait d’amande, skyr et fruits rouges': ['Juin', 'Juillet', 'Août', 'Septembre'],
            'Œufs brouillés, pain complet et fruit': ['Septembre', 'Octobre', 'Novembre', 'Décembre', 'Janvier', 'Février'],
            'Porridge au lait, banane et beurre de cacahuète': ['Septembre', 'Octobre', 'Novembre', 'Décembre', 'Janvier', 'Février'],
            'Fromage blanc, miel et fruits de saison': ['Mars', 'Avril', 'Mai', 'Juin', 'Juillet']
        };
        const idea = (title, ingredients, nutrition, steps = []) => ({
            title,
            baseServings: 1,
            months: seasonByTitle[title] || [],
            ingredients,
            steps,
            nutrition
        });
        return [
            idea('Porridge au lait d’amande, skyr et fruit de saison', ['80 g de flocons d’avoine', '300 ml de lait d’amande', '100 g de skyr', '1 fruit de saison'], { calories: 450, protein: 18, carbs: 60, fat: 12, fiber: 8 }, ['Faire chauffer les flocons avec le lait d’amande, ajouter le skyr et le fruit.']),
            idea('Œufs sur le plat, fruit, skyr et graines de chia', ['2 œufs', '1 fruit de saison', '100 g de skyr', '10 g de graines de chia'], { calories: 400, protein: 25, carbs: 35, fat: 20, fiber: 6 }, ['Cuire les œufs sur le plat et servir avec le fruit, le skyr et les graines de chia.']),
            idea('Yaourt grec, banane et flocons d’avoine', ['200 g de yaourt grec', '1 banane', '40 g de flocons d’avoine'], { calories: 400, protein: 20, carbs: 65, fat: 10, fiber: 7 }),
            idea('Tartines de pain complet, fromage et fruit', ['2 tranches de pain complet', '40 g de fromage', '1 fruit de saison'], { calories: 450, protein: 20, carbs: 50, fat: 20, fiber: 6 }),
            idea('Smoothie au lait d’amande, skyr et fruits rouges', ['300 ml de lait d’amande', '150 g de skyr', '150 g de fruits rouges'], { calories: 350, protein: 18, carbs: 45, fat: 10, fiber: 6 }),
            idea('Œufs brouillés, pain complet et fruit', ['3 œufs', '2 tranches de pain complet', '1 fruit de saison'], { calories: 450, protein: 25, carbs: 45, fat: 22, fiber: 5 }),
            idea('Porridge au lait, banane et beurre de cacahuète', ['80 g de flocons d’avoine', '300 ml de lait', '1 banane', '15 g de beurre de cacahuète'], { calories: 550, protein: 20, carbs: 75, fat: 20, fiber: 8 }),
            idea('Fromage blanc, miel et fruits de saison', ['200 g de fromage blanc', '1 c. à soupe de miel', '1 fruit de saison'], { calories: 300, protein: 15, carbs: 40, fat: 5, fiber: 4 })
        ];
    }

    getLocalSnackIdeas() {
        const idea = (title, ingredients, nutrition, audience, months, steps = []) => ({
            title,
            baseServings: 1,
            months,
            ingredients,
            steps,
            nutrition,
            audience
        });
        return [
            idea('Compote de fruits de saison', ['1 compote de fruits de saison'], { calories: 120, protein: 2, carbs: 28, fat: 1, fiber: 3 }, ['enfant', 'tous'], ['Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre']),
            idea('Yaourt et banane', ['1 yaourt nature', '1 banane'], { calories: 180, protein: 8, carbs: 30, fat: 4, fiber: 3 }, ['enfant', 'tous'], ['Septembre', 'Octobre', 'Novembre', 'Décembre', 'Janvier', 'Février']),
            idea('Pomme et fromage blanc', ['1 pomme', '100 g de fromage blanc'], { calories: 160, protein: 8, carbs: 25, fat: 4, fiber: 4 }, ['enfant', 'tous'], ['Septembre', 'Octobre', 'Novembre', 'Décembre', 'Janvier', 'Février']),
            idea('Fruits rouges et yaourt', ['150 g de fruits rouges', '1 yaourt nature'], { calories: 150, protein: 7, carbs: 25, fat: 3, fiber: 3 }, ['enfant', 'tous'], ['Juin', 'Juillet', 'Août']),
            idea('Biscuits et compote', ['2 biscuits', '1 compote de fruits de saison'], { calories: 200, protein: 3, carbs: 35, fat: 6, fiber: 2 }, ['enfant', 'tous'], ['Septembre', 'Octobre', 'Novembre', 'Décembre', 'Janvier', 'Février']),
            idea('Skyr et fruits rouges', ['150 g de skyr', '100 g de fruits rouges'], { calories: 180, protein: 18, carbs: 20, fat: 3, fiber: 4 }, ['adulte', 'tous'], ['Juin', 'Juillet', 'Août']),
            idea('Pomme et beurre de cacahuète', ['1 pomme', '15 g de beurre de cacahuète'], { calories: 250, protein: 8, carbs: 30, fat: 12, fiber: 5 }, ['adulte', 'tous'], ['Septembre', 'Octobre', 'Novembre', 'Décembre', 'Janvier', 'Février']),
            idea('Houmous et crudités', ['50 g de houmous', '1 carotte', '1 concombre'], { calories: 200, protein: 8, carbs: 20, fat: 10, fiber: 6 }, ['adulte', 'tous'], ['Mars', 'Avril', 'Mai', 'Juin', 'Juillet']),
            idea('Fromage blanc, miel et fruits de saison', ['150 g de fromage blanc', '1 c. à soupe de miel', '1 fruit de saison'], { calories: 220, protein: 12, carbs: 30, fat: 5, fiber: 4 }, ['adulte', 'tous'], ['Mars', 'Avril', 'Mai', 'Juin', 'Juillet']),
            idea('Fruit de saison', ['1 fruit de saison'], { calories: 80, protein: 1, carbs: 20, fat: 0, fiber: 3 }, ['enfant', 'adulte', 'tous'], ['Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre']),
            idea('Yaourt nature et fruit', ['1 yaourt nature', '1 fruit de saison'], { calories: 150, protein: 8, carbs: 25, fat: 4, fiber: 3 }, ['enfant', 'adulte', 'tous'], ['Septembre', 'Octobre', 'Novembre', 'Décembre', 'Janvier', 'Février'])
        ];
    }

    generateMenusLocally() {
        this.captureManualMenuSelections();
        this.saveMenuAiRules();
        const seasonMonths = this.getMenuAiSeasonMonths();
        const promptRules = this.getMenuAiPromptRules();
        const globalExcludedTerms = [...this.getMenuAiExcludedTerms(), ...promptRules.excluded];
        const stockEntries = this.getUsableStockEntries();
        const plan = { petitDejeuner: Array(7).fill(''), dejeuner: Array(7).fill(''), gouter: Array(7).fill(''), diner: Array(7).fill('') };
        const generatedMeals = {};
        const personalTitles = {};
        const personalMeals = {};
        const usedTitles = new Set();
        const menuSlots = this.menuSlots || [...this.sharedMenuSlots, ...this.personalMenuSlots];
        const usedTitlesBySlot = Object.fromEntries(menuSlots.map(slot => [slot, new Map()]));
        const getSlotUses = (slot, title) => usedTitlesBySlot[slot]?.get(title) || 0;
        const markTitleUsed = (slot, title) => {
            usedTitles.add(title);
            if (!usedTitlesBySlot[slot]) usedTitlesBySlot[slot] = new Map();
            usedTitlesBySlot[slot].set(title, getSlotUses(slot, title) + 1);
        };
        const emptyNutrition = () => ({ calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 });
        const sharedRatio = this.getMenuSharedRatio();
        const addNutrition = (target, nutrition) => {
            Object.keys(target).forEach(key => {
                target[key] += Number(nutrition?.[key]) || 0;
            });
            return target;
        };
        const getManualMeal = (selection, key, personal) => selection?.meal || this.findMenuMealByTitle(selection.title, key, personal);
        const createManualCandidate = (selection, key, personal, participants = []) => {
            const meal = getManualMeal(selection, key, personal);
            return {
                idea: {
                    title: selection.title,
                    ingredients: meal?.ingredients || [],
                    steps: meal?.steps || [],
                    months: meal?.months || [],
                    baseServings: meal?.baseServings || (personal ? 1 : 4),
                    nutrition: meal?.nutrition || {}
                },
                score: 0,
                tie: 0,
                participants,
                participantIndexes: participants.map(member => this.members.indexOf(member)),
                manual: true
            };
        };
        const getFixedPersonalNutrition = (dayIndex, memberIndex) => {
            const totals = emptyNutrition();
            this.personalMenuSlots.forEach(slot => {
                const key = this.getPersonalMealKey(dayIndex, memberIndex, slot);
                const selection = this.manualMenuSelections.personal[key];
                if (!selection?.title) return;
                addNutrition(totals, getManualMeal(selection, key, true)?.nutrition);
            });
            return totals;
        };

        for (let dayIndex = 0; dayIndex < this.daysOfWeek.length; dayIndex++) {
            const slotCandidates = {};
            for (const slot of this.sharedMenuSlots) {
                const manualKey = this.getGeneratedMealKey(dayIndex, slot);
                const manualSelection = this.manualMenuSelections.shared[manualKey];
                if (manualSelection?.title) {
                    const participants = this.getMealParticipants(dayIndex, slot);
                    slotCandidates[slot] = [createManualCandidate(manualSelection, manualKey, false, participants)];
                    continue;
                }
                const ideas = this.withMarkdownRecipes(this.getLocalMenuIdeas(slot), slot);
                const participants = this.getMealParticipants(dayIndex, slot);
                const participantIndexes = participants.map(member => this.members.indexOf(member));
                const slotExcludedTerms = [
                    ...globalExcludedTerms,
                    ...participants.flatMap(member => this.getMemberDislikeTerms(member))
                ];
                const candidates = ideas.filter(idea => {
                    if (!this.isMealInSeason(idea, seasonMonths)) return false;
                    if (!this.mealMatchesSlotDiet(idea, slot)) return false;
                    if (slotExcludedTerms.some(term => this.mealMatchesTerm(idea, term))) return false;
                    const ratingHistory = this.getMenuRatingHistoryForTitle(idea.title)
                        .filter(entry => participantIndexes.includes(Number(entry.memberIndex)));
                    return !ratingHistory.some(entry => entry.note <= 2);
                });
                if (candidates.length === 0) {
                    this.setMenuAiStatus(`Aucune proposition pour ${this.daysOfWeek[dayIndex]} (${slot}) avec ces règles, dégoûts ou notes.`, 'error');
                    return;
                }
                const scored = candidates.map(idea => {
                    const promptScore = promptRules.preferred.filter(term => this.mealMatchesTerm(idea, term)).length;
                    const positiveRatings = this.getMenuRatingHistoryForTitle(idea.title)
                        .filter(entry => participantIndexes.includes(Number(entry.memberIndex)) && entry.note >= 4).length;
                    const usedPenalty = getSlotUses(slot, idea.title) * 2 + (usedTitles.has(idea.title) ? 0.25 : 0);
                    const stockScore = this.getMenuStockScore(idea, dayIndex, stockEntries);
                    return { idea, score: promptScore + positiveRatings * 3 - usedPenalty + stockScore, tie: Math.random(), participants, participantIndexes };
                });
                scored.sort((a, b) => b.score - a.score || a.tie - b.tie);
                slotCandidates[slot] = scored;
            }

            const membersWithGoals = this.members.map((member, index) => {
                const fixedPersonalMealCount = this.personalMenuSlots.filter(slot => {
                    const key = this.getPersonalMealKey(dayIndex, index, slot);
                    return Boolean(this.manualMenuSelections.personal[key]?.title);
                }).length;
                return {
                    index,
                    age: Number(member.age) || 0,
                    goals: this.getMemberNutritionGoals(member),
                    sharedRatio: this.getMemberSharedGoalRatio(dayIndex, index),
                    fixedPersonal: getFixedPersonalNutrition(dayIndex, index),
                    fixedPersonalMealCount
                };
            }).filter(entry => Object.values(entry.goals).some(value => value > 0));
            const membersWithSharedGoals = membersWithGoals.filter(entry => entry.sharedRatio > 0);
            const sharedComboOptions = [];

            slotCandidates.dejeuner.forEach(lunch => {
                slotCandidates.diner.forEach(dinner => {
                    const combo = [lunch, dinner];
                    const portionRatios = this.getSharedComboPortionRatios(combo, membersWithGoals);
                    let deficit = 0;
                    let score = 0;
                    membersWithSharedGoals.forEach(entry => {
                        const portionRatio = portionRatios[entry.index] ?? 1;
                        const totals = emptyNutrition();
                        combo.forEach(candidate => {
                            if (!candidate.participantIndexes.includes(entry.index)) return;
                            const nutrition = this.scaleNutrition(candidate.idea.nutrition || {}, candidate.manual ? 1 : portionRatio);
                            Object.keys(totals).forEach(key => {
                                totals[key] += Number(nutrition[key]) || 0;
                            });
                        });
                        const fixedPersonal = entry.fixedPersonal || emptyNutrition();
                        const fixedPersonalMealCount = Number(entry.fixedPersonalMealCount) || 0;
                        const effectiveSharedRatio = fixedPersonalMealCount === this.personalMenuSlots.length
                            ? 1
                            : entry.sharedRatio;
                        const sharedGoals = {
                            calories: Math.max(0, entry.goals.calories - fixedPersonal.calories) * effectiveSharedRatio,
                            proteinMin: Math.max(0, entry.goals.proteinMin - fixedPersonal.protein) * effectiveSharedRatio,
                            carbsMin: Math.max(0, entry.goals.carbsMin - fixedPersonal.carbs) * effectiveSharedRatio,
                            fatMin: Math.max(0, entry.goals.fatMin - fixedPersonal.fat) * effectiveSharedRatio,
                            fiberMin: Math.max(0, entry.goals.fiberMin - fixedPersonal.fiber) * effectiveSharedRatio
                        };
                        deficit += this.getNutritionGoalDeficit(totals, sharedGoals);
                        if (this.mealMeetsNutritionGoals(totals, sharedGoals)) score += 10;
                    });
                    combo.forEach((candidate, slotIndex) => {
                        const slot = this.sharedMenuSlots[slotIndex];
                        score += candidate.score - getSlotUses(slot, candidate.idea.title) * 3;
                    });
                    sharedComboOptions.push({ combo, deficit, score });
                });
            });
            const bestSharedOption = this.selectMenuCombo(sharedComboOptions);
            if (!bestSharedOption) {
                this.setMenuAiStatus(`Impossible de composer ${this.daysOfWeek[dayIndex]} avec ces contraintes.`, 'error');
                return;
            }
            const bestSharedCombo = bestSharedOption.combo;

            const sharedPortionRatios = this.getSharedComboPortionRatios(bestSharedCombo, membersWithGoals);
            const sharedTotals = this.members.map((_, memberIndex) => {
                const portionRatio = sharedPortionRatios[memberIndex] ?? 1;
                const totals = emptyNutrition();
                bestSharedCombo.forEach(candidate => {
                    if (!candidate.participantIndexes.includes(memberIndex)) return;
                    const nutrition = this.scaleNutrition(candidate.idea.nutrition || {}, candidate.manual ? 1 : portionRatio);
                    Object.keys(totals).forEach(key => {
                        totals[key] += Number(nutrition[key]) || 0;
                    });
                });
                return totals;
            });
            bestSharedCombo.forEach((candidate, slotIndex) => {
                if (candidate.manual) return;
                const slot = this.sharedMenuSlots[slotIndex];
                const idea = candidate.idea;
                plan[slot][dayIndex] = idea.title;
                generatedMeals[this.getGeneratedMealKey(dayIndex, slot)] = {
                    title: idea.title,
                    ingredients: idea.ingredients,
                    steps: idea.steps,
                    months: idea.months,
                    baseServings: idea.baseServings,
                    nutrition: idea.nutrition,
                    servings: candidate.participants.length,
                    generated: true
                };
                markTitleUsed(slot, idea.title);
            });

            let personalError = false;
            this.members.forEach((member, memberIndex) => {
                const personalCandidates = {};
                this.personalMenuSlots.forEach(slot => {
                    const key = this.getPersonalMealKey(dayIndex, memberIndex, slot);
                    const manualSelection = this.manualMenuSelections.personal[key];
                    if (manualSelection?.title) {
                        personalCandidates[slot] = [createManualCandidate(manualSelection, key, true)];
                        return;
                    }
                    const ideas = this.withMarkdownRecipes(slot === 'petitDejeuner' ? this.getLocalBreakfastIdeas() : this.getLocalSnackIdeas(), slot);
                    const candidates = ideas.filter(idea => {
                        if (!this.isMealInSeason(idea, seasonMonths)) return false;
                        if (slot === 'gouter' && !this.mealMatchesAudience(idea, member)) return false;
                        if (globalExcludedTerms.some(term => this.mealMatchesTerm(idea, term))) return false;
                        if (this.getMemberDislikeTerms(member).some(term => this.mealMatchesTerm(idea, term))) return false;
                        const ratingHistory = this.getMenuRatingHistoryForTitle(idea.title)
                            .filter(entry => Number(entry.memberIndex) === memberIndex);
                        return !ratingHistory.some(entry => entry.note <= 2);
                    });
                    if (candidates.length === 0) {
                        personalError = true;
                        this.setMenuAiStatus(`Aucune proposition pour ${member.name} (${slot}) le ${this.daysOfWeek[dayIndex]}.`, 'error');
                        return;
                    }
                    const scored = candidates.map(idea => {
                        const promptScore = promptRules.preferred.filter(term => this.mealMatchesTerm(idea, term)).length;
                        const positiveRatings = this.getMenuRatingHistoryForTitle(idea.title)
                            .filter(entry => Number(entry.memberIndex) === memberIndex && entry.note >= 4).length;
                        const usedPenalty = getSlotUses(slot, idea.title) * 2 + (usedTitles.has(idea.title) ? 0.25 : 0);
                        const stockScore = this.getMenuStockScore(idea, dayIndex, stockEntries);
                        return { idea, score: promptScore + positiveRatings * 3 - usedPenalty + stockScore, tie: Math.random() };
                    });
                    scored.sort((a, b) => b.score - a.score || a.tie - b.tie);
                    personalCandidates[slot] = scored;
                });
                if (personalError) return;

                const goals = this.getMemberNutritionGoals(member);
                const personalComboOptions = [];
                personalCandidates.petitDejeuner.forEach(breakfast => {
                    personalCandidates.gouter.forEach(snack => {
                        const totals = { ...sharedTotals[memberIndex] };
                        const personalCandidatesInCombo = [breakfast, snack];
                        const generatedPersonalNutrition = personalCandidatesInCombo
                            .filter(candidate => !candidate.manual)
                            .map(candidate => candidate.idea.nutrition || {});
                        personalCandidatesInCombo
                            .filter(candidate => candidate.manual)
                            .forEach(candidate => {
                                Object.keys(totals).forEach(key => {
                                    totals[key] += Number(candidate.idea.nutrition?.[key]) || 0;
                                });
                            });
                        const personalRatio = this.getPersonalPortionRatio(totals, generatedPersonalNutrition, goals);
                        personalCandidatesInCombo.forEach(candidate => {
                            const nutrition = this.scaleNutrition(candidate.idea.nutrition || {}, candidate.manual ? 1 : personalRatio);
                            Object.keys(totals).forEach(key => {
                                totals[key] += Number(nutrition[key]) || 0;
                            });
                        });
                        const deficit = this.getNutritionGoalDeficit(totals, goals, member);
                        const combo = [breakfast, snack];
                        const score = combo.reduce((total, candidate, index) =>
                            total + candidate.score - getSlotUses(this.personalMenuSlots[index], candidate.idea.title) * 3, 0) +
                            (this.mealMeetsNutritionGoals(totals, goals) ? 10 : 0) + Math.random() * 0.01;
                        personalComboOptions.push({ combo, deficit, score, totals: { ...totals } });
                    });
                });
                let bestPersonalOption = null;
                const age = Number(member.age) || 0;
                if (age > 0 && age < 18 && goals.calories > 0 && goals.proteinMin > 0) {
                    const calorieOptions = personalComboOptions.filter(option =>
                        Math.abs(option.totals.calories - goals.calories) <= goals.calories * 0.05
                    );
                    calorieOptions.sort((a, b) =>
                        Math.abs(a.totals.protein - goals.proteinMin) - Math.abs(b.totals.protein - goals.proteinMin)
                        || a.deficit - b.deficit
                        || b.score - a.score
                    );
                    bestPersonalOption = calorieOptions[0] || null;
                }
                if (!bestPersonalOption) bestPersonalOption = this.selectMenuCombo(personalComboOptions);
                if (!bestPersonalOption) {
                    personalError = true;
                    this.setMenuAiStatus(`Impossible de composer les repas individuels de ${member.name} le ${this.daysOfWeek[dayIndex]}.`, 'error');
                    return;
                }
                const bestPersonalCombo = bestPersonalOption.combo;
                bestPersonalCombo.forEach((candidate, slotIndex) => {
                    if (candidate.manual) return;
                    const slot = this.personalMenuSlots[slotIndex];
                    const idea = candidate.idea;
                    const key = this.getPersonalMealKey(dayIndex, memberIndex, slot);
                    personalTitles[key] = idea.title;
                    personalMeals[key] = {
                        title: idea.title,
                        ingredients: idea.ingredients,
                        steps: idea.steps,
                        months: idea.months,
                        baseServings: 1,
                        nutrition: idea.nutrition,
                        servings: 1,
                        generated: true
                    };
                    markTitleUsed(slot, idea.title);
                });
            });
            if (personalError) return;
        }

        const previousInitialProposals = this.menuInitialProposals || {};
        const previousPersonalInitialProposals = this.menuPersonalInitialProposals || {};
        this.applyManualMenuSelections(plan, generatedMeals, personalTitles, personalMeals);
        this.menuPlan = plan;
        this.menuGeneratedMeals = generatedMeals;
        this.menuPersonalTitles = personalTitles;
        this.menuPersonalMeals = personalMeals;
        this.adjustMenuPortionsToCalories();
        this.menuInitialProposals = { ...generatedMeals };
        Object.keys(this.manualMenuSelections.shared).forEach(key => {
            if (previousInitialProposals[key]) this.menuInitialProposals[key] = previousInitialProposals[key];
        });
        this.menuPersonalInitialProposals = { ...personalMeals };
        Object.keys(this.manualMenuSelections.personal).forEach(key => {
            if (previousPersonalInitialProposals[key]) this.menuPersonalInitialProposals[key] = previousPersonalInitialProposals[key];
        });
        this.menuRatings = {};
        this.importedShopping = null;
        this.saveData();
        this.renderMenuAgenda();
        this.renderShoppingList();
        this.renderMenuAiParticipants();

        let goalCount = 0;
        let unmetGoals = 0;
        this.daysOfWeek.forEach((_, dayIndex) => {
            this.members.forEach((member, memberIndex) => {
                const goals = this.getMemberNutritionGoals(member);
                if (!Object.values(goals).some(value => value > 0)) return;
                goalCount++;
                const totals = this.getDailyNutrition(dayIndex, memberIndex);
                if (!this.mealMeetsNutritionGoals(totals, goals)) unmetGoals++;
            });
        });
        const nutritionMessage = goalCount === 0
            ? 'Aucun objectif nutritionnel renseigné.'
            : unmetGoals === 0
                ? 'Objectifs nutritionnels atteints sur les estimations.'
                : `${unmetGoals} objectif(s) journalier(s) non atteint(s) — voir le contrôle.`;
        const totalProposals = Object.keys(personalMeals).length + Object.keys(generatedMeals).length;
        const expiringStockCount = stockEntries.filter(entry => entry.expiry.status === 'soon').length;
        const stockMessage = stockEntries.length > 0
            ? ` Stock priorisé : ${stockEntries.length} aliment(s) disponible(s), dont ${expiringStockCount} à consommer vite.`
            : ' Aucun aliment non périmé exploitable dans le stock.';
        this.setMenuAiStatus(
            `✓ ${totalProposals} propositions locales créées (saison : ${seasonMonths.join(', ')}). ${nutritionMessage}${stockMessage} Prompt, dégoûts et notes pris en compte ; courses générées déduites du stock non périmé.`,
            unmetGoals > 0 ? 'error' : 'success'
        );
    }
    
    renderFreeTextSlot(title) {
        if (!title || this.getMealByTitle(title) || this.isGeneratedMealTitle(title)) return '';
        return `<div class="slot-free-text">\ud83d\udccb ${this.escapeHtml(title)}</div>`;
    }
    
    renderMenuAgenda() {
        const container = document.getElementById('menuAgenda');
        if (!container) return;

        const hasAnyMenu = this.menuSlots.some(slot => (this.menuPlan[slot] || []).some(Boolean)) || Object.keys(this.menuPersonalTitles).length > 0;
        if (this.meals.length === 0 && !hasAnyMenu) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-utensils"></i>
                    <p>Aucun repas dans votre bibliothèque pour l'instant</p>
                    <button class="btn-primary" onclick="app.showSection('admin')">
                        <i class="fas fa-plus"></i> Ajouter des repas dans Admin › Repas
                    </button>
                </div>
            `;
            return;
        }

        const agendaSlots = this.menuAgendaSlots || ['petitDejeuner', 'dejeuner', 'diner', 'gouter'];
        const activeSlot = agendaSlots.includes(this.currentMenuMealSlot) ? this.currentMenuMealSlot : agendaSlots[0];
        this.currentMenuMealSlot = activeSlot;
        const activeSlotLabel = this.menuSlotLabels[activeSlot];
        const personalSlot = this.isPersonalMenuSlot(activeSlot);

        const getMealOptions = slot => ['<option value="">— Choisir un repas —</option>']
            .concat(this.meals
                .filter(meal => this.mealMatchesSlot(meal, slot))
                .map(meal => `<option value="${this.escapeHtml(meal.title)}">${this.escapeHtml(meal.title)}</option>`))
            .join('');
        const getSlotOptions = (dayIndex, slot) => {
            const options = getMealOptions(slot);
            const currentTitle = this.menuPlan[slot][dayIndex];
            if (!currentTitle) return options;
            const currentMeal = this.getMealByTitle(currentTitle);
            if (currentMeal && this.mealMatchesSlot(currentMeal, slot)) return options;
            const label = this.isGeneratedMealTitle(currentTitle) ? 'proposition locale' : 'texte libre';
            return options + `<option value="${this.escapeHtml(currentTitle)}">${this.escapeHtml(currentTitle)} — ${label}</option>`;
        };
        const getPersonalOptions = (dayIndex, memberIndex, slot) => {
            const options = getMealOptions(slot);
            const currentTitle = this.getPersonalMealTitle(dayIndex, memberIndex, slot);
            if (!currentTitle) return options;
            const currentMeal = this.getMealByTitle(currentTitle);
            if (currentMeal && this.mealMatchesSlot(currentMeal, slot)) return options;
            const label = this.isGeneratedMealTitle(currentTitle) ? 'proposition locale' : 'texte libre';
            return options + `<option value="${this.escapeHtml(currentTitle)}">${this.escapeHtml(currentTitle)} — ${label}</option>`;
        };

        const renderDay = (day, dayIndex) => {
            const dayStyle = `--day-color: var(--menu-day-${dayIndex + 1})`;
            if (personalSlot) {
                return `
                    <article class="menu-meal-day menu-meal-day-personal" data-day="${dayIndex}" data-slot="${activeSlot}" style="${dayStyle}">
                        <div class="menu-meal-day-label">
                            <span class="menu-day-icon">${this.menuDayIcons[dayIndex]}</span>
                            <h4>${day}</h4>
                            <span class="menu-slot-participants">${this.members.length} pers.</span>
                        </div>
                        <div class="menu-meal-day-content">
                            ${this.members.length > 0 ? `
                                <div class="menu-meal-personal-grid">
                                    ${this.members.map((member, memberIndex) => `
                                        <div class="menu-personal-meal" data-day="${dayIndex}" data-member="${memberIndex}" data-slot="${activeSlot}">
                                            <span class="menu-personal-name">${this.escapeHtml(member.name)}</span>
                                            <select class="menu-slot-select no-print" aria-label="${this.escapeHtml(member.name)} — ${day} — ${activeSlotLabel}" onchange="app.setPersonalMenuSlot(${dayIndex}, ${memberIndex}, '${activeSlot}', this.value)">
                                                ${getPersonalOptions(dayIndex, memberIndex, activeSlot)}
                                            </select>
                                            <div class="menu-personal-meta">
                                                ${this.renderMenuPortionBadge(dayIndex, activeSlot, memberIndex)}
                                                ${this.renderInitialProposalButton(dayIndex, activeSlot, memberIndex)}
                                                ${this.renderMenuRatings(dayIndex, activeSlot, memberIndex)}
                                            </div>
                                        </div>`).join('')}
                                </div>` : '<p class="menu-no-members">Ajoute des membres dans Admin › Membres pour composer ce repas.</p>'}
                        </div>
                    </article>`;
            }

            return `
                <article class="menu-meal-day menu-meal-day-shared" data-day="${dayIndex}" data-slot="${activeSlot}" style="${dayStyle}">
                    <div class="menu-meal-day-label">
                        <span class="menu-day-icon">${this.menuDayIcons[dayIndex]}</span>
                        <h4>${day}</h4>
                        <span class="menu-slot-participants">${this.getMealParticipantCount(dayIndex, activeSlot)} pers.</span>
                    </div>
                    <div class="menu-meal-day-content">
                        <div class="menu-slot" data-day="${dayIndex}" data-slot="${activeSlot}">
                            <select class="menu-slot-select no-print" aria-label="${day} — ${activeSlotLabel}" onchange="app.setMenuSlot(${dayIndex}, '${activeSlot}', this.value)">
                                ${getSlotOptions(dayIndex, activeSlot)}
                            </select>
                            <div class="menu-meal-meta">
                                ${this.renderMenuPortionBadge(dayIndex, activeSlot)}
                                ${this.renderInitialProposalButton(dayIndex, activeSlot)}
                                ${this.renderFreeTextSlot(this.menuPlan[activeSlot][dayIndex])}
                                ${this.renderMenuRatings(dayIndex, activeSlot)}
                            </div>
                        </div>
                    </div>
                </article>`;
        };

        container.innerHTML = `
            <p class="menu-hint no-print">Choisis un type de repas pour modifier les sept jours. Les portions et les notes restent accessibles sans agrandir la page.</p>
            <div class="menu-meal-tabs no-print" role="tablist" aria-label="Type de repas">
                ${agendaSlots.map(slot => `
                    <button type="button" class="menu-meal-tab ${slot === activeSlot ? 'active' : ''}" data-slot="${slot}" role="tab" aria-selected="${slot === activeSlot}" aria-controls="menuMealPanel" onclick="app.switchMenuMealSlot('${slot}')">
                        <span class="slot-emoji">${this.menuSlotIcons[slot]}</span>
                        <span>${this.menuSlotLabels[slot]}</span>
                    </button>`).join('')}
            </div>
            <section class="menu-meal-panel" id="menuMealPanel" role="tabpanel" aria-label="${activeSlotLabel}">
                <div class="menu-meal-panel-header">
                    <div class="menu-meal-panel-title">
                        <span class="slot-emoji">${this.menuSlotIcons[activeSlot]}</span>
                        <h3>${activeSlotLabel}</h3>
                    </div>
                    <span class="menu-meal-panel-hint">${personalSlot ? 'Un choix par personne' : 'Un repas commun aux participants'}</span>
                </div>
                <div class="menu-meal-days">
                    ${this.daysOfWeek.map(renderDay).join('')}
                </div>
            </section>
        `;

        if (personalSlot) {
            this.daysOfWeek.forEach((_, dayIndex) => {
                this.members.forEach((__, memberIndex) => {
                    const select = container.querySelector(`.menu-personal-meal[data-day="${dayIndex}"][data-member="${memberIndex}"][data-slot="${activeSlot}"] select`);
                    if (select) select.value = this.getPersonalMealTitle(dayIndex, memberIndex, activeSlot);
                });
            });
        } else {
            this.daysOfWeek.forEach((_, dayIndex) => {
                const select = container.querySelector(`.menu-slot[data-day="${dayIndex}"][data-slot="${activeSlot}"] select`);
                if (select) select.value = this.menuPlan[activeSlot][dayIndex] || '';
            });
        }
        this.renderMenuNutrition();
    }
    
    buildShoppingList() {
        const itemsByCategory = {};
        let hasMeals = false;
        const addMeal = (ingredients) => {
            const cleaned = ingredients.map(rawIngredient => String(rawIngredient).trim()).filter(Boolean);
            if (cleaned.length === 0) return;
            hasMeals = true;
            cleaned.forEach(ingredient => {
                const category = this.categorizeIngredient(ingredient);
                if (!itemsByCategory[category]) itemsByCategory[category] = new Map();
                const parsed = this.parseShoppingIngredient(ingredient);
                const key = parsed ? `quantity:${parsed.key}` : `text:${this.normalizeText(ingredient)}`;
                const existing = itemsByCategory[category].get(key);
                if (existing) {
                    existing.count++;
                    if (parsed && existing.quantity !== null) {
                        existing.quantity += parsed.quantity;
                        existing.name = this.formatShoppingIngredient(existing.quantity, existing.suffix);
                    }
                } else {
                    itemsByCategory[category].set(key, {
                        name: parsed ? this.formatShoppingIngredient(parsed.quantity, parsed.suffix) : ingredient,
                        quantity: parsed ? parsed.quantity : null,
                        suffix: parsed?.suffix || '',
                        unit: parsed ? parsed.unit : '',
                        label: parsed ? parsed.label : ingredient,
                        count: 1
                    });
                }
            });
        };

        this.daysOfWeek.forEach((day, dayIndex) => {
            this.sharedMenuSlots.forEach(slot => {
                const title = this.menuPlan[slot][dayIndex];
                if (!title) return;
                const meal = this.getMenuMealForSlot(dayIndex, slot);
                if (!meal) return;
                addMeal(this.getScaledIngredientsForSlot(dayIndex, slot, meal));
            });
            this.personalMenuSlots.forEach(slot => {
                this.members.forEach((member, memberIndex) => {
                    const meal = this.getPersonalMealForSlot(dayIndex, memberIndex, slot);
                    if (!meal) return;
                    addMeal(meal.ingredients || []);
                });
            });
        });

        this.subtractStockFromShoppingList(itemsByCategory);
        return hasMeals ? itemsByCategory : null;
    }

    subtractStockFromShoppingList(itemsByCategory) {
        const stockEntries = this.getUsableStockEntries();
        if (stockEntries.length === 0) return;
        Object.values(itemsByCategory).forEach(items => {
            Array.from(items.entries()).forEach(([key, item]) => {
                const matches = this.getStockEntriesForParts(item, stockEntries, item.quantity === null);
                if (matches.length === 0) return;
                if (item.quantity === null) {
                    items.delete(key);
                    return;
                }
                let remaining = item.quantity;
                matches.forEach(entry => {
                    if (remaining <= 0) return;
                    const needed = this.convertStockQuantity(remaining, item.unit, entry.food.unit);
                    if (needed === null) return;
                    const used = Math.min(entry.remaining, needed);
                    if (used <= 0) return;
                    const usedInItemUnit = this.convertStockQuantity(used, entry.food.unit, item.unit);
                    if (usedInItemUnit === null) return;
                    entry.remaining = Math.max(0, Math.round((entry.remaining - used) * 1000000) / 1000000);
                    remaining = Math.max(0, Math.round((remaining - usedInItemUnit) * 1000000) / 1000000);
                });
                if (remaining <= 0.000001) {
                    items.delete(key);
                } else {
                    item.quantity = remaining;
                    item.name = this.formatShoppingIngredient(remaining, item.suffix);
                }
            });
        });
    }
    
    categorizeIngredient(ingredient) {
        const normalizeForCategory = value => String(value)
            .toLowerCase()
            .replace(/[’']/g, ' ')
            .replace(/œ/g, 'oe')
            .replace(/æ/g, 'ae')
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/[^a-z0-9]+/g, ' ')
            .replace(/\s+/g, ' ')
            .trim();
        const normalized = normalizeForCategory(ingredient);
        const escapeRegExp = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const matchesKeyword = keyword => {
            const normalizedKeyword = normalizeForCategory(keyword);
            if (!normalizedKeyword) return false;
            const pattern = normalizedKeyword.split(' ').map(word => {
                const base = word.length > 4 && /[sx]$/.test(word) && !/(ss|is|us)$/.test(word)
                    ? word.slice(0, -1)
                    : word;
                return `${escapeRegExp(base)}(s|x|es)?`;
            }).join('\\s+');
            return new RegExp(`(^|[^a-z])${pattern}([^a-z]|$)`).test(normalized);
        };

        for (const category of this.shoppingCategories) {
            if (category.keywords.some(keyword => normalizeForCategory(keyword).includes(' ') && matchesKeyword(keyword))) {
                return category.name;
            }
        }

        for (const category of this.shoppingCategories) {
            if (category.keywords.some(matchesKeyword)) {
                return category.name;
            }
        }
        return 'Autres';
    }
    
    getImportedShoppingGroups() {
        const imported = this.importedShopping;
        if (!imported || !Array.isArray(imported.groups)) return null;
        const groups = imported.groups
            .filter(group => group && group.name && Array.isArray(group.items) && group.items.length > 0)
            .map(group => ({
                name: group.name,
                icon: group.icon || '\ud83d\uded2',
                color: group.color || '#7f8c8d',
                items: group.items.map(item => ({ name: String(item), badge: '' }))
            }));
        return groups.length > 0 ? groups : null;
    }
    
    buildGeneratedShoppingGroups() {
        const itemsByCategory = this.buildShoppingList();
        if (!itemsByCategory) return null;
        return this.shoppingCategoryOrder
            .filter(cat => itemsByCategory[cat]?.size > 0)
            .map(cat => {
                const config = this.shoppingCategories.find(c => c.name === cat);
                return {
                    name: cat,
                    icon: config.icon,
                    color: config.color,
                    items: Array.from(itemsByCategory[cat].values()).map(item => ({
                        name: item.name,
                        badge: item.quantity === null && item.count > 1 ? `\u00d7${item.count}` : ''
                    }))
                };
            });
    }
    
    getShoppingDisplayGroups() {
        return this.getImportedShoppingGroups() || this.buildGeneratedShoppingGroups();
    }
    
    renderShoppingList() {
        const container = document.getElementById('menuCourses');
        if (!container) return;
        
        const groups = this.getShoppingDisplayGroups();
        const importedGroups = this.getImportedShoppingGroups();
        
        if (!groups || groups.length === 0) {
            const message = groups
                ? 'Tous les ingrédients nécessaires sont déjà dans votre stock non périmé.'
                : 'Planifiez d\'abord vos repas dans l\'onglet « Agenda des menus » ou importez un fichier Markdown avec une liste de courses';
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-basket-shopping"></i>
                    <p>${message}</p>
                </div>
            `;
            return;
        }
        
        container.innerHTML = `
            <div class="shopping-title">
                <span class="shopping-title-icon">\ud83d\uded2</span>
                <h3>Ma liste de courses</h3>
                <span class="shopping-subtitle">Coche chaque article quand tu l'as trouv\u00e9 !</span>
            </div>
            ${importedGroups ? `
                <div class="shopping-import-note no-print">
                    <span><i class="fas fa-file-import"></i> Liste import\u00e9e${this.importedShopping.fileName ? ` depuis \u00ab ${this.escapeHtml(this.importedShopping.fileName)} \u00bb` : ''}</span>
                    <button class="btn-secondary" id="clearImportedShopping">Recalculer depuis la biblioth\u00e8que</button>
                </div>
            ` : ''}
            <div class="shopping-groups">
                ${groups.map(group => `
                    <div class="shopping-group" style="--category-color: ${group.color}">
                        <div class="shopping-group-header">
                            <span class="shopping-group-icon">${group.icon}</span>
                            <h4>${this.escapeHtml(group.name)}</h4>
                            <span class="shopping-group-count">${group.items.length}</span>
                        </div>
                        <ul class="shopping-items">
                            ${group.items.map(item => `
                                <li class="shopping-item">
                                    <label>
                                        <input type="checkbox">
                                        <span class="shopping-item-name">${this.escapeHtml(item.name)}</span>
                                        ${item.badge ? `<span class="shopping-item-count">${item.badge}</span>` : ''}
                                    </label>
                                </li>
                            `).join('')}
                        </ul>
                    </div>
                `).join('')}
            </div>
            <p class="shopping-footer">\u2b50 Bonne chasse aux courses !</p>
        `;
        
        document.getElementById('clearImportedShopping')?.addEventListener('click', () => {
            this.importedShopping = null;
            this.saveData();
            this.renderShoppingList();
        });
    }
    
    normalizeText(text) {
        return String(text).toLowerCase()
            .replace(/[’']/g, '')
            .replace(/œ/g, 'oe')
            .replace(/æ/g, 'ae')
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '');
    }
    
    stripMarkdownFormatting(line) {
        return String(line)
            .replace(/^#{1,6}\s*/, '')
            .replace(/^\s*[-*+]\s+(\[[ xX]\]\s*)?/, '')
            .replace(/[\*_`]/g, '')
            .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{200D}]/gu, '')
            .trim();
    }
    
    findDayHeadingIndex(line) {
        const plain = this.stripMarkdownFormatting(line);
        if (!plain || /dejeuner|d[iî]ner/i.test(plain)) return -1;
        const normalized = this.normalizeText(plain).replace(/[:\s]+$/, '').trim();
        if (normalized.length > 30) return -1;
        return this.daysOfWeek.findIndex(day =>
            new RegExp(`(^|[^a-z])${day.toLowerCase()}([^a-z]|$)`).test(normalized)
        );
    }
    
    cleanImportedMealName(value) {
        const cleaned = String(value).replace(/^["«']|["»']$/g, '').trim();
        if (!cleaned || ['-', '\u2014', '\u2013', '_', 'x', 'aucun', 'rien'].includes(cleaned.toLowerCase())) return '';
        return cleaned;
    }
    
    extractMealFromLine(line) {
        const plain = this.stripMarkdownFormatting(line);
        const normalized = this.normalizeText(plain);
        let slot = null;
        if (normalized.includes('petit') && normalized.includes('dejeuner')) slot = 'petitDejeuner';
        else if (normalized.includes('dejeuner')) slot = 'dejeuner';
        else if (normalized.includes('gouter')) slot = 'gouter';
        else if (/(^|[^a-z])diner([^a-z]|$)/.test(normalized)) slot = 'diner';
        if (!slot) return null;
        
        let value = '';
        const colonIndex = plain.indexOf(':');
        if (colonIndex !== -1) {
            value = plain.slice(colonIndex + 1);
        } else if (slot === 'petitDejeuner') {
            value = plain.replace(/petit[-\s]d[éeê]jeuner|petit dejeuner/gi, '');
        } else if (slot === 'gouter') {
            value = plain.replace(/g[oô]uter|gouter/gi, '');
        } else {
            value = slot === 'dejeuner'
                ? plain.replace(/d[éeê]jeuner|dejeuner/gi, '')
                : plain.replace(/d[iî]ner|diner/gi, '');
        }
        return { slot, name: this.cleanImportedMealName(value) };
    }
    
    matchMealTitle(title) {
        const normalized = this.normalizeText(title);
        const meal = this.meals.find(m => this.normalizeText(m.title) === normalized);
        return meal ? meal.title : title;
    }
    
    parseMenusMarkdown(text) {
        const plan = { petitDejeuner: Array(7).fill(''), dejeuner: Array(7).fill(''), gouter: Array(7).fill(''), diner: Array(7).fill('') };
        const shoppingGroups = {};
        let count = 0;
        let currentDay = -1;
        let mealRegion = null;
        let menuColumn = 1;
        let inShopping = false;
        let currentCategory = null;
        
        const mapCategory = (headingText) => {
            const normalized = this.normalizeText(headingText);
            let name = 'Autres';
            if (normalized.includes('fruit')) name = 'Fruits';
            else if (normalized.includes('legume sec')) name = 'L\u00e9gumes secs';
            else if (normalized.includes('legume')) name = 'L\u00e9gumes';
            else if (normalized.includes('viande')) name = 'Viandes';
            else if (normalized.includes('poisson')) name = 'Poissons';
            else if (normalized.includes('laitier')) name = 'Produits laitiers';
            else if (normalized.includes('feculent') || normalized.includes('pain')) name = 'F\u00e9culents';
            else if (normalized.includes('epicerie') || normalized.includes('placard')) name = '\u00c9piceries sal\u00e9es';
            if (!shoppingGroups[name]) shoppingGroups[name] = [];
            return name;
        };
        
        String(text).split(/\r?\n/).forEach(rawLine => {
            const line = rawLine.trim();
            if (!line) return;
            
            const isHashHeading = /^#{1,6}\s/.test(line);
            const isBoldOnlyLine = /^\*\*[^*]+\*\*:?$/.test(line);
            
            if (isHashHeading || isBoldOnlyLine) {
                const plain = this.stripMarkdownFormatting(line);
                const normalized = this.normalizeText(plain);
                
                const dayIndex = this.findDayHeadingIndex(line);
                if (dayIndex !== -1) {
                    currentDay = dayIndex;
                    mealRegion = null;
                    return;
                }
                
                if (isHashHeading) {
                    if (/petit/.test(normalized) && normalized.includes('dejeuner')) {
                        mealRegion = 'petitDejeuner';
                        currentDay = -1;
                        inShopping = false;
                        return;
                    }
                    if (!/petit/.test(normalized) && normalized.includes('dejeuner')) {
                        mealRegion = 'dejeuner';
                        currentDay = -1;
                        inShopping = false;
                        return;
                    }
                    if (normalized.includes('gouter')) {
                        mealRegion = 'gouter';
                        currentDay = -1;
                        inShopping = false;
                        return;
                    }
                    if (!/petit/.test(normalized) && /(^|[^a-z])diner/.test(normalized)) {
                        mealRegion = 'diner';
                        currentDay = -1;
                        inShopping = false;
                        return;
                    }
                    if (normalized.includes('liste de course')) {
                        inShopping = true;
                        currentCategory = null;
                        mealRegion = null;
                        currentDay = -1;
                        return;
                    }
                    if (inShopping && /^###\s/.test(line)) {
                        currentCategory = mapCategory(plain);
                        return;
                    }
                    if (inShopping && /^##\s/.test(line)) {
                        inShopping = false;
                        currentCategory = null;
                    }
                }
                
                mealRegion = null;
                currentDay = -1;
                return;
            }
            
            if (line.startsWith('|')) {
                const cells = line.split('|').slice(1, -1).map(cell => cell.trim());
                if (cells.length < 2) return;
                if (cells.every(cell => /^[-: ]*$/.test(cell))) return;
                
                const firstCell = this.normalizeText(cells[0]).replace(/[:\s]+$/, '').trim();
                if (/^jour$/.test(firstCell) || cells.some(cell => this.normalizeText(cell).includes('menu'))) {
                    const menuIdx = cells.findIndex(cell => this.normalizeText(cell).includes('menu'));
                    menuColumn = menuIdx !== -1 ? menuIdx : 1;
                    return;
                }
                
                if (!mealRegion) return;
                const dayIndex = this.findDayIndexInText(cells[0]);
                if (dayIndex === -1) return;
                const name = this.extractTableName(cells[menuColumn] ?? cells[cells.length - 1]);
                if (!name) return;
                const title = this.matchMealTitle(name);
                if (plan[mealRegion][dayIndex] !== title) {
                    plan[mealRegion][dayIndex] = title;
                    count++;
                }
                return;
            }
            
            if (inShopping && currentCategory && /^[-*+]\s+/.test(line)) {
                const plain = this.stripMarkdownFormatting(line);
                const normalizedItem = this.normalizeText(plain);
                if (!normalizedItem || normalizedItem.includes('rien a acheter')) return;
                shoppingGroups[currentCategory].push(plain);
                return;
            }
            
            if (currentDay === -1) return;
            const extracted = this.extractMealFromLine(line);
            if (!extracted || !extracted.name) return;
            const title = this.matchMealTitle(extracted.name);
            if (plan[extracted.slot][currentDay] !== title) {
                plan[extracted.slot][currentDay] = title;
                count++;
            }
        });
        
        const shopping = Object.entries(shoppingGroups)
            .filter(([, items]) => items.length > 0)
            .map(([name, items]) => {
                const config = this.shoppingCategories.find(c => c.name === name);
                return { name, icon: config.icon, color: config.color, items };
            });
        
        const unknown = [...plan.petitDejeuner, ...plan.dejeuner, ...plan.gouter, ...plan.diner]
            .filter(title => title && !this.getMealByTitle(title))
            .filter((title, index, list) => list.indexOf(title) === index);
        
        return { plan, count, unknown, shoppingGroups: shopping };
    }
    
    findDayIndexInText(text) {
        const normalized = this.normalizeText(this.stripMarkdownFormatting(text));
        return this.daysOfWeek.findIndex(day =>
            new RegExp(`(^|[^a-z])${day.toLowerCase()}([^a-z]|$)`).test(normalized)
        );
    }
    
    extractTableName(cell) {
        const plain = this.stripMarkdownFormatting(cell);
        if (!plain) return '';
        let name = plain;
        const colonIndex = plain.indexOf(':');
        if (colonIndex !== -1 && colonIndex <= 60) {
            name = plain.slice(0, colonIndex);
        }
        name = name.trim().replace(/[,;]\s*$/, '');
        if (name.length > 100) {
            name = `${name.slice(0, 100).trim()}\u2026`;
        }
        return this.cleanImportedMealName(name);
    }
    
    importMenusFromMarkdown(file) {
        const reader = new FileReader();
        reader.onload = () => this.applyImportedMenus(String(reader.result), file.name);
        reader.onerror = () => alert('Impossible de lire le fichier. R\u00e9essaie avec un fichier Markdown (.md).');
        reader.readAsText(file);
    }
    
    applyImportedMenus(text, fileName = '') {
        const { plan, count, unknown, shoppingGroups } = this.parseMenusMarkdown(text);
        const shoppingCount = shoppingGroups.reduce((total, group) => total + group.items.length, 0);
        
        if (count === 0 && shoppingCount === 0) {
            alert('Aucun menu ni liste de courses d\u00e9tect\u00e9 dans ce fichier.\n\nFormats accept\u00e9s :\n\u2014 un titre par jour (\u00ab ### Lundi \u00bb) suivi de lignes \u00ab D\u00e9jeuner : ... \u00bb / \u00ab D\u00eener : ... \u00bb\n\u2014 un tableau avec une colonne Jour et une colonne Menu sous un titre \u00ab D\u00e9jeuners \u00bb ou \u00ab D\u00eeners \u00bb\n\u2014 une section \u00ab Liste de courses \u00bb avec des sous-titres par rayon');
            return;
        }
        
        const hasCurrentPlan = this.menuSlots.flatMap(slot => this.menuPlan[slot] || []).some(Boolean);
        if (count > 0 && hasCurrentPlan && !confirm('Remplacer le planning actuel par le contenu du fichier ?')) {
            return;
        }
        
        if (count > 0) {
            this.menuPlan = plan;
            this.menuGeneratedMeals = {};
            this.menuPersonalTitles = {};
            this.menuPersonalMeals = {};
            this.menuInitialProposals = {};
            this.menuPersonalInitialProposals = {};
            this.menuRatings = {};
            this.manualMenuSelections = { shared: {}, personal: {} };
        }
        this.importedShopping = shoppingGroups.length > 0 ? { fileName, groups: shoppingGroups } : null;
        this.saveData();
        this.switchMenuTab(count > 0 ? 'menuAgenda' : 'menuCourses');
        
        const parts = [];
        if (count > 0) parts.push(`Menus import\u00e9s : ${count} cr\u00e9neau(x) rempli(s) sur 14`);
        if (shoppingCount > 0) parts.push(`Liste de courses import\u00e9e : ${shoppingCount} article(s) dans ${shoppingGroups.length} rayon(s)`);
        const unknownNote = count > 0 && unknown.length > 0
            ? `\n\nRepas inconnus de la biblioth\u00e8que (affich\u00e9s en texte libre) : ${unknown.slice(0, 5).join(', ')}${unknown.length > 5 ? ` + ${unknown.length - 5} autres` : ''}`
            : '';
        alert(`${parts.join('\n')}.${unknownNote}`);
    }
    
    printMenus() {
        const printArea = document.getElementById('printArea');
        if (!printArea) return;
        
        const dateStr = new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
        
        if (this.currentMenuTab === 'menuCourses') {
            const groups = this.getShoppingDisplayGroups();
            if (!groups || groups.length === 0) {
                alert(groups ? 'Tous les ingrédients nécessaires sont déjà dans votre stock non périmé.' : 'Aucun repas planifié cette semaine. Remplissez d’abord l’agenda des menus ou importez un fichier avec une liste de courses.');
                return;
            }
            
            const groupsHtml = groups.map(group => `
                <div class="print-day">
                    <h3>${group.icon} ${this.escapeHtml(group.name)}</h3>
                    <ul class="print-tasks">
                        ${group.items.map(item => `
                            <li>
                                <span class="print-checkbox"></span>
                                <span class="print-emoji">${group.icon}</span>
                                <span class="print-task-title">${this.escapeHtml(item.name)}</span>
                                ${item.badge ? `<span class="print-duration">${item.badge}</span>` : ''}
                            </li>
                        `).join('')}
                    </ul>
                </div>
            `).join('');
            
            printArea.innerHTML = `
                <div class="print-header">
                    <h1>\ud83d\uded2 Liste de courses</h1>
                    <p>Coche chaque article quand tu l'as trouv\u00e9 ! G\u00e9n\u00e9r\u00e9 le ${dateStr}</p>
                </div>
                <div class="print-grid">${groupsHtml}</div>
            `;
        } else {
            const hasAny = this.menuSlots.flatMap(slot => this.menuPlan[slot] || []).some(Boolean);
            if (!hasAny) {
                alert('Aucun repas planifi\u00e9 cette semaine. Remplissez d\u2019abord l\u2019agenda des menus.');
                return;
            }
            
            const dayCards = this.daysOfWeek.map((day, dayIndex) => {
                const dejeuner = this.menuPlan.dejeuner[dayIndex] || '—';
                const diner = this.menuPlan.diner[dayIndex] || '—';
                const personalLines = this.personalMenuSlots.map(slot => {
                    const values = this.members.map((member, memberIndex) =>
                        `${member.name} : ${this.getPersonalMealTitle(dayIndex, memberIndex, slot) || '—'}`
                    ).join(' ; ');
                    return `<p class="print-meal"><span class="print-emoji">${this.menuSlotIcons[slot]}</span> <strong>${this.menuSlotLabels[slot]} :</strong> ${this.escapeHtml(values)}</p>`;
                }).join('');
                return `
                    <div class="print-day">
                        <h3>${this.menuDayIcons[dayIndex]} ${day}</h3>
                        ${personalLines}
                        <p class="print-meal"><span class="print-emoji">\ud83c\udf1e</span> <strong>D\u00e9jeuner :</strong> ${this.escapeHtml(dejeuner)}</p>
                        <p class="print-meal"><span class="print-emoji">\ud83c\udf19</span> <strong>D\u00eener :</strong> ${this.escapeHtml(diner)}</p>
                    </div>
                `;
            }).join('');
            
            printArea.innerHTML = `
                <div class="print-header">
                    <h1>\ud83c\udf7d Menus de la semaine</h1>
                    <p>G\u00e9n\u00e9r\u00e9 le ${dateStr}</p>
                </div>
                <div class="print-grid">${dayCards}</div>
            `;
        }
        
        window.print();
    }
    
    // ===== Appointment Management =====
    openAppointmentForm(appointment = null, index = null) {
        const overlay = document.getElementById('appointmentFormOverlay');
        
        if (appointment) {
            // Edit mode
            this.currentEditIndex = index;
            this.currentEditType = 'appointment';
            document.getElementById('appointmentFormTitle').textContent = 'Modifier le rendez-vous à planifier';
            document.getElementById('appointmentTitle').value = appointment.title || '';
            document.getElementById('appointmentLocation').value = appointment.location || '';
            document.getElementById('appointmentTargetMonth').value = appointment.targetMonth || '';
            document.getElementById('appointmentTargetYear').value = String(appointment.targetYear || new Date().getFullYear());
            document.getElementById('appointmentPerson').value = appointment.personIndex === null || appointment.personIndex === undefined ? '' : String(appointment.personIndex);
            document.getElementById('appointmentReminder').value = appointment.reminderMonths || '';
            this.renderChecklistInputs('appointmentChecklist', appointment.checklist || []);
        } else {
            // Add mode
            this.currentEditIndex = null;
            this.currentEditType = null;
            document.getElementById('appointmentFormTitle').textContent = 'Ajouter un rendez-vous à planifier';
            document.getElementById('appointmentTitle').value = '';
            document.getElementById('appointmentLocation').value = '';
            document.getElementById('appointmentTargetMonth').value = '';
            document.getElementById('appointmentTargetYear').value = String(new Date().getFullYear());
            document.getElementById('appointmentPerson').value = '';
            document.getElementById('appointmentReminder').value = '';
            this.renderChecklistInputs('appointmentChecklist', []);
        }
        
        overlay.classList.add('active');
    }
    
    openScheduledAppointmentForm(appointment = null, index = null) {
        const overlay = document.getElementById('scheduledAppointmentFormOverlay');
        
        if (appointment) {
            // Edit mode
            this.currentEditIndex = index;
            this.currentEditType = 'scheduledAppointment';
            document.getElementById('scheduledAppointmentFormTitle').textContent = 'Modifier le rendez-vous pris';
            document.getElementById('scheduledTitle').value = appointment.title || '';
            document.getElementById('scheduledLocation').value = appointment.location || '';
            document.getElementById('scheduledDate').value = appointment.date || '';
            document.getElementById('scheduledTime').value = appointment.time || '';
            this.renderChecklistInputs('scheduledChecklist', appointment.checklist || []);
        } else {
            // Add mode
            this.currentEditIndex = null;
            this.currentEditType = null;
            document.getElementById('scheduledAppointmentFormTitle').textContent = 'Ajouter un rendez-vous pris';
            document.getElementById('scheduledTitle').value = '';
            document.getElementById('scheduledLocation').value = '';
            document.getElementById('scheduledDate').value = '';
            document.getElementById('scheduledTime').value = '';
            this.renderChecklistInputs('scheduledChecklist', []);
        }
        
        overlay.classList.add('active');
    }
    
    openMedicationOrderForm(order = null, index = null) {
        const overlay = document.getElementById('medicationOrderFormOverlay');
        
        if (order) {
            // Edit mode
            this.currentEditIndex = index;
            this.currentEditType = 'medicationOrder';
            document.getElementById('medicationOrderFormTitle').textContent = 'Modifier la commande de médicament';
            document.getElementById('medicationName').value = order.medicationName || '';
            document.getElementById('medicationPerson').value = order.personIndex || '';
            document.getElementById('medicationFrequency').value = order.frequency || '';
            document.getElementById('medicationReminder').value = String(order.reminderMonths ?? 2);
            document.getElementById('medicationStartDate').value = order.startDate || '';
            document.getElementById('medicationNotes').value = order.notes || '';
        } else {
            // Add mode
            this.currentEditIndex = null;
            this.currentEditType = null;
            document.getElementById('medicationOrderFormTitle').textContent = 'Ajouter une commande de médicament';
            document.getElementById('medicationName').value = '';
            document.getElementById('medicationPerson').value = '';
            document.getElementById('medicationFrequency').value = '';
            document.getElementById('medicationReminder').value = '2';
            document.getElementById('medicationStartDate').value = '';
            document.getElementById('medicationNotes').value = '';
        }
        
        overlay.classList.add('active');
    }
    
    renderChecklistInputs(containerId, checklist) {
        const container = document.getElementById(containerId);
        container.innerHTML = '';
        
        checklist.forEach((item, index) => {
            const row = document.createElement('div');
            row.className = 'checklist-input-row';
            row.innerHTML = `
                <input type="text" value="${this.escapeHtml(item)}" data-index="${index}" placeholder="Élément de la checklist">
                <button type="button" class="remove-item" onclick="app.removeChecklistItem('${containerId}', ${index})">
                    <i class="fas fa-trash"></i>
                </button>
            `;
            container.appendChild(row);
        });
    }
    
    addChecklistItem(containerId) {
        const container = document.getElementById(containerId);
        const rows = container.querySelectorAll('.checklist-input-row');
        const index = rows.length;
        
        const row = document.createElement('div');
        row.className = 'checklist-input-row';
        row.innerHTML = `
            <input type="text" value="" data-index="${index}" placeholder="Élément de la checklist">
            <button type="button" class="remove-item" onclick="app.removeChecklistItem('${containerId}', ${index})">
                <i class="fas fa-trash"></i>
            </button>
        `;
        container.appendChild(row);
    }
    
    removeChecklistItem(containerId, index) {
        const container = document.getElementById(containerId);
        const row = container.querySelector(`.checklist-input-row input[data-index="${index}"]`).parentElement;
        if (row) {
            row.remove();
            // Re-index remaining items
            container.querySelectorAll('.checklist-input-row').forEach((r, i) => {
                r.querySelector('input').dataset.index = i;
                r.querySelector('.remove-item').setAttribute('onclick', `app.removeChecklistItem('${containerId}', ${i})`);
            });
        }
    }
    
    getChecklistFromContainer(containerId) {
        const container = document.getElementById(containerId);
        const checklist = [];
        container.querySelectorAll('.checklist-input-row input').forEach(input => {
            const value = input.value.trim();
            if (value) {
                checklist.push(value);
            }
        });
        return checklist;
    }
    
    saveAppointment() {
        const title = document.getElementById('appointmentTitle').value.trim();
        const location = document.getElementById('appointmentLocation').value.trim();
        const targetMonth = parseInt(document.getElementById('appointmentTargetMonth').value);
        const targetYear = parseInt(document.getElementById('appointmentTargetYear').value) || new Date().getFullYear();
        const personRaw = document.getElementById('appointmentPerson').value;
        const personIndex = personRaw === '' ? null : parseInt(personRaw);
        const reminderMonths = parseInt(document.getElementById('appointmentReminder').value);
        const checklist = this.getChecklistFromContainer('appointmentChecklist');
        
        if (!title) {
            alert('Veuillez entrer un titre pour le rendez-vous');
            return;
        }
        
        if (isNaN(targetMonth)) {
            alert('Veuillez sélectionner un mois cible');
            return;
        }
        
        if (isNaN(reminderMonths)) {
            alert('Veuillez sélectionner une période de rappel');
            return;
        }
        
        const appointment = {
            title,
            location,
            targetMonth,
            targetYear,
            personIndex,
            reminderMonths,
            checklist,
            createdAt: new Date().toISOString()
        };
        
        if (this.currentEditIndex !== null) {
            this.appointments[this.currentEditIndex] = appointment;
        } else {
            this.appointments.push(appointment);
        }
        
        this.saveData();
        this.closeAllForms();
        this.renderUpcomingAppointments();
    }
    
    saveScheduledAppointment() {
        const title = document.getElementById('scheduledTitle').value.trim();
        const location = document.getElementById('scheduledLocation').value.trim();
        const date = document.getElementById('scheduledDate').value;
        const time = document.getElementById('scheduledTime').value;
        const checklist = this.getChecklistFromContainer('scheduledChecklist');
        
        if (!title) {
            alert('Veuillez entrer un titre pour le rendez-vous');
            return;
        }
        
        if (!date) {
            alert('Veuillez sélectionner une date');
            return;
        }
        
        const appointment = {
            title,
            location,
            date,
            time,
            personIndex: this.tempAppointmentData?.personIndex ?? null,
            checklist,
            createdAt: new Date().toISOString()
        };
        
        if (this.currentEditIndex !== null) {
            this.appointments[this.currentEditIndex] = appointment;
        } else {
            this.appointments.push(appointment);
        }
        
        this.saveData();
        this.closeAllForms();
        this.renderScheduledAppointments();
    }
    
    saveMedicationOrder() {
        const medicationName = document.getElementById('medicationName').value.trim();
        const personIndex = parseInt(document.getElementById('medicationPerson').value);
        const frequency = parseInt(document.getElementById('medicationFrequency').value);
        const reminderMonths = parseInt(document.getElementById('medicationReminder').value) || 0;
        const startDate = document.getElementById('medicationStartDate').value;
        const notes = document.getElementById('medicationNotes').value.trim();
        
        if (!medicationName) {
            alert('Veuillez entrer un nom pour le médicament');
            return;
        }
        
        if (isNaN(personIndex)) {
            alert('Veuillez sélectionner une personne');
            return;
        }
        
        if (isNaN(frequency)) {
            alert('Veuillez sélectionner une fréquence');
            return;
        }
        
        const order = {
            medicationName,
            personIndex,
            frequency,
            reminderMonths,
            startDate,
            notes,
            createdAt: new Date().toISOString()
        };
        
        if (this.currentEditIndex !== null) {
            this.medicationOrders[this.currentEditIndex] = order;
        } else {
            this.medicationOrders.push(order);
        }
        
        this.saveData();
        this.closeAllForms();
        this.renderMedicationOrders();
    }
    
    editAppointment(index) {
        this.openAppointmentForm(this.appointments[index], index);
    }
    
    editScheduledAppointment(index) {
        this.openScheduledAppointmentForm(this.appointments[index], index);
    }
    
    editMedicationOrder(index) {
        this.openMedicationOrderForm(this.medicationOrders[index], index);
    }
    
    deleteAppointment(index) {
        if (confirm('Êtes-vous sûr de vouloir supprimer ce rendez-vous à planifier ?')) {
            this.appointments.splice(index, 1);
            this.saveData();
            this.renderUpcomingAppointments();
        }
    }
    
    deleteScheduledAppointment(index) {
        if (confirm('Êtes-vous sûr de vouloir supprimer ce rendez-vous ?')) {
            this.appointments.splice(index, 1);
            this.saveData();
            this.renderScheduledAppointments();
        }
    }
    
    deleteMedicationOrder(index) {
        if (confirm('Êtes-vous sûr de vouloir supprimer cette commande de médicament ?')) {
            this.medicationOrders.splice(index, 1);
            this.saveData();
            this.renderMedicationOrders();
        }
    }
    
    renderUpcomingAppointments() {
        const container = document.getElementById('upcomingAppointmentsList');
        
        if (this.appointments.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-calendar-plus"></i>
                    <p>Aucun rendez-vous à planifier pour l'instant</p>
                </div>
            `;
            return;
        }
        
        // Filter appointments that don't have a specific date (only target month)
        const upcomingAppointments = this.appointments.filter(appt => !appt.date);
        
        if (upcomingAppointments.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-calendar-plus"></i>
                    <p>Aucun rendez-vous à planifier pour l'instant</p>
                </div>
            `;
            return;
        }
        
        // Sort by target month
        upcomingAppointments.sort((a, b) => a.targetMonth - b.targetMonth);
        
        container.innerHTML = upcomingAppointments.map((appt, index) => {
            const now = new Date();
            const targetYear = appt.targetYear || (appt.targetMonth >= now.getMonth() ? now.getFullYear() : now.getFullYear() + 1);
            const targetMonthName = `${this.months[appt.targetMonth] || 'Mois inconnu'} ${targetYear}`;
            const person = appt.personIndex !== null && appt.personIndex !== undefined ? this.members[appt.personIndex]?.name : null;
            const actualIndex = this.appointments.indexOf(appt);
            
            return `
            <div class="appointment-card upcoming">
                <div class="appointment-header">
                    <div>
                        <div class="appointment-title">${this.escapeHtml(appt.title)}</div>
                        ${appt.location ? `<div class="appointment-meta"><i class="fas fa-map-marker-alt"></i> ${this.escapeHtml(appt.location)}</div>` : ''}
                    </div>
                    <div class="card-actions">
                        <button class="btn-edit" onclick="app.editAppointment(${actualIndex})">
                            <i class="fas fa-edit"></i> Modifier
                        </button>
                        <button class="btn-delete" onclick="app.deleteAppointment(${actualIndex})">
                            <i class="fas fa-trash"></i> Supprimer
                        </button>
                    </div>
                </div>
                <div class="appointment-meta">
                    <span><i class="fas fa-calendar"></i> <strong>Mois cible:</strong> ${targetMonthName}</span>
                    ${person ? `<span><i class="fas fa-user"></i> <strong>Personne:</strong> ${this.escapeHtml(person)}</span>` : ''}
                    <span><i class="fas fa-bell"></i> <strong>Rappel:</strong> ${appt.reminderMonths} mois avant</span>
                </div>
                ${appt.checklist && appt.checklist.length > 0 ? `
                <div class="appointment-checklist">
                    <h4>Checklist pour le rendez-vous</h4>
                    <ul class="checklist-items">
                        ${appt.checklist.map(item => `
                            <li>
                                <input type="checkbox" id="check-${actualIndex}-${appt.checklist.indexOf(item)}">
                                <label for="check-${actualIndex}-${appt.checklist.indexOf(item)}">${this.escapeHtml(item)}</label>
                            </li>
                        `).join('')}
                    </ul>
                </div>
                ` : ''}
                <button class="btn-primary" onclick="app.convertToScheduled(${actualIndex})" style="margin-top: 15px; width: 100%;">
                    <i class="fas fa-calendar-check"></i> Convertir en rendez-vous pris
                </button>
            </div>
        `}).join('');
    }
    
    renderScheduledAppointments() {
        const container = document.getElementById('scheduledAppointmentsList');
        
        if (this.appointments.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-calendar-check"></i>
                    <p>Aucun rendez-vous pris pour l'instant</p>
                </div>
            `;
            return;
        }
        
        // Filter appointments that have a specific date
        const scheduledAppointments = this.appointments.filter(appt => appt.date);
        
        if (scheduledAppointments.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-calendar-check"></i>
                    <p>Aucun rendez-vous pris pour l'instant</p>
                </div>
            `;
            return;
        }
        
        // Sort by date
        scheduledAppointments.sort((a, b) => new Date(a.date) - new Date(b.date));
        
        container.innerHTML = scheduledAppointments.map((appt, index) => {
            const actualIndex = this.appointments.indexOf(appt);
            const dateObj = new Date(appt.date);
            const formattedDate = dateObj.toLocaleDateString('fr-FR', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
            
            return `
            <div class="appointment-card scheduled">
                <div class="appointment-header">
                    <div>
                        <div class="appointment-title">${this.escapeHtml(appt.title)}</div>
                        ${appt.location ? `<div class="appointment-meta"><i class="fas fa-map-marker-alt"></i> ${this.escapeHtml(appt.location)}</div>` : ''}
                    </div>
                    <div class="card-actions">
                        <button class="btn-edit" onclick="app.editScheduledAppointment(${actualIndex})">
                            <i class="fas fa-edit"></i> Modifier
                        </button>
                        <button class="btn-delete" onclick="app.deleteScheduledAppointment(${actualIndex})">
                            <i class="fas fa-trash"></i> Supprimer
                        </button>
                    </div>
                </div>
                <div class="appointment-meta">
                    <span class="appointment-date"><i class="fas fa-calendar-alt"></i> ${formattedDate}</span>
                    ${appt.time ? `<span><i class="fas fa-clock"></i> ${appt.time}</span>` : ''}
                </div>
                ${appt.checklist && appt.checklist.length > 0 ? `
                <div class="appointment-checklist">
                    <h4>Checklist pour le rendez-vous</h4>
                    <ul class="checklist-items">
                        ${appt.checklist.map(item => `
                            <li>
                                <input type="checkbox" id="check-scheduled-${actualIndex}-${appt.checklist.indexOf(item)}">
                                <label for="check-scheduled-${actualIndex}-${appt.checklist.indexOf(item)}">${this.escapeHtml(item)}</label>
                            </li>
                        `).join('')}
                    </ul>
                </div>
                ` : ''}
            </div>
        `}).join('');
    }
    
    renderMedicationOrders() {
        const container = document.getElementById('medicationOrdersList');
        
        if (this.medicationOrders.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-pills"></i>
                    <p>Aucune commande de médicament pour l'instant</p>
                </div>
            `;
            return;
        }
        
        // Sort by next order date
        const now = new Date();
        this.medicationOrders.forEach(order => {
            if (order.startDate) {
                const startDate = new Date(order.startDate);
                const monthsPassed = (now.getFullYear() - startDate.getFullYear()) * 12 +
                                    (now.getMonth() - startDate.getMonth());
                const nextOrderIn = order.frequency - (monthsPassed % order.frequency);
                order.nextOrderDate = new Date(startDate);
                order.nextOrderDate.setMonth(startDate.getMonth() + Math.ceil(monthsPassed / order.frequency) * order.frequency);
            } else {
                order.nextOrderDate = now;
            }
        });
        
        this.medicationOrders.sort((a, b) => a.nextOrderDate - b.nextOrderDate);
        
        container.innerHTML = this.medicationOrders.map((order, index) => {
            const person = this.members[order.personIndex] || { name: 'Inconnu' };
            const formattedNextDate = order.nextOrderDate ? order.nextOrderDate.toLocaleDateString('fr-FR') : 'À déterminer';
            
            let frequencyText = '';
            switch(order.frequency) {
                case 1: frequencyText = 'Tous les mois'; break;
                case 2: frequencyText = 'Tous les 2 mois'; break;
                case 3: frequencyText = 'Tous les 3 mois'; break;
                case 6: frequencyText = 'Tous les 6 mois'; break;
                case 12: frequencyText = 'Tous les ans'; break;
                default: frequencyText = `Tous les ${order.frequency} mois`;
            }
            
            return `
            <div class="medication-card">
                <div class="appointment-header">
                    <div>
                        <div class="medication-name">${this.escapeHtml(order.medicationName)}</div>
                        <div class="medication-info">
                            <div class="medication-info-item">
                                <i class="fas fa-user"></i>
                                <span><strong>Personne:</strong> ${this.escapeHtml(person.name)}</span>
                            </div>
                            <div class="medication-info-item">
                                <i class="fas fa-sync-alt"></i>
                                <span class="medication-frequency">${frequencyText}</span>
                            </div>
                            ${order.startDate ? `
                            <div class="medication-info-item">
                                <i class="fas fa-calendar"></i>
                                <span><strong>Prochaine commande:</strong> ${formattedNextDate}</span>
                            </div>
                            ` : ''}
                            ${(order.reminderMonths ?? 2) > 0 ? `
                            <div class="medication-info-item">
                                <i class="fas fa-bell"></i>
                                <span><strong>Rappel RDV:</strong> ${(order.reminderMonths ?? 2) === 1 ? '1 mois avant' : `${order.reminderMonths ?? 2} mois avant`}</span>
                            </div>
                            ` : ''}
                            ${order.notes ? `
                            <div class="medication-info-item">
                                <i class="fas fa-sticky-note"></i>
                                <span><strong>Notes:</strong> ${this.escapeHtml(order.notes)}</span>
                            </div>
                            ` : ''}
                        </div>
                    </div>
                    <div class="card-actions">
                        <button class="btn-edit" onclick="app.editMedicationOrder(${index})">
                            <i class="fas fa-edit"></i> Modifier
                        </button>
                        <button class="btn-delete" onclick="app.deleteMedicationOrder(${index})">
                            <i class="fas fa-trash"></i> Supprimer
                        </button>
                    </div>
                </div>
            </div>
        `}).join('');
    }
    
    convertToScheduled(index) {
        const appt = this.appointments[index];
        if (!appt) return;
        
        // Remove from appointments (will be re-added with date)
        this.appointments.splice(index, 1);
        
        // Open the scheduled form with pre-filled data
        this.currentEditIndex = null;
        this.currentEditType = null;
        
        document.getElementById('scheduledTitle').value = appt.title || '';
        document.getElementById('scheduledLocation').value = appt.location || '';
        document.getElementById('scheduledDate').value = '';
        document.getElementById('scheduledTime').value = '';
        this.renderChecklistInputs('scheduledChecklist', appt.checklist || []);
        
        document.getElementById('scheduledAppointmentFormOverlay').classList.add('active');
        
        // Store the original appointment data temporarily
        this.tempAppointmentData = appt;
    }
    
    // ===== Calendar Management =====
    currentCalendarDate = new Date();
    
    getCalendarMonthData(year, month) {
        const monthAppointments = this.appointments.filter(appt => {
            if (appt.date) {
                const apptDate = new Date(appt.date);
                return apptDate.getFullYear() === year && apptDate.getMonth() === month;
            }
            return false;
        });
        const monthMedications = this.medicationOrders.filter(order => {
            if (order.startDate && order.nextOrderDate) {
                const nextDate = new Date(order.nextOrderDate);
                return nextDate.getFullYear() === year && nextDate.getMonth() === month;
            }
            return false;
        });
        const monthReminders = this.medicationOrders.filter(order => {
            const lead = order.reminderMonths ?? 2;
            if (lead <= 0 || !order.startDate || !order.nextOrderDate) return false;
            const nextDate = new Date(order.nextOrderDate);
            const reminderDate = new Date(nextDate.getFullYear(), nextDate.getMonth() - lead, 1);
            return reminderDate.getFullYear() === year && reminderDate.getMonth() === month;
        });
        const now = new Date();
        const upcomingYear = appt => appt.targetYear || (appt.targetMonth >= now.getMonth() ? now.getFullYear() : now.getFullYear() + 1);
        const monthUpcoming = this.appointments.filter(appt => {
            if (appt.date || appt.targetMonth === undefined || appt.targetMonth === null) return false;
            return upcomingYear(appt) === year && appt.targetMonth === month;
        });
        const monthUpcomingReminders = this.appointments.filter(appt => {
            if (appt.date || appt.targetMonth === undefined || appt.targetMonth === null) return false;
            const reminderDate = new Date(upcomingYear(appt), appt.targetMonth - appt.reminderMonths, 1);
            return reminderDate.getFullYear() === year && reminderDate.getMonth() === month;
        });
        return { monthAppointments, monthMedications, monthReminders, monthUpcoming, monthUpcomingReminders, upcomingYear };
    }

    renderCalendar() {
        const container = document.getElementById('calendarDays');
        const title = document.getElementById('calendarTitle');

        const year = this.currentCalendarDate.getFullYear();
        const month = this.currentCalendarDate.getMonth();

        // Update title
        const monthName = this.months[month];
        title.textContent = `${monthName} ${year}`;

        // Get first day of month and total days
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const startingDay = firstDay.getDay();
        const totalDays = lastDay.getDate();
        
        const { monthAppointments, monthMedications, monthReminders, monthUpcoming, monthUpcomingReminders } = this.getCalendarMonthData(year, month);

        // Create calendar days
        let html = '';
        
        // Add empty cells for days before the first day of the month
        for (let i = 0; i < startingDay; i++) {
            html += '<div class="calendar-day empty"></div>';
        }
        
        // Add days of the month
        const today = new Date();
        for (let day = 1; day <= totalDays; day++) {
            const date = new Date(year, month, day);
            const isToday = date.toDateString() === today.toDateString();
            
            // Check for appointments
            const dayAppointments = monthAppointments.filter(appt => {
                const apptDate = new Date(appt.date);
                return apptDate.getDate() === day;
            });
            
            // Check for medication orders
            const dayMedications = monthMedications.filter(order => {
                if (order.nextOrderDate) {
                    const orderDate = new Date(order.nextOrderDate);
                    return orderDate.getDate() === day;
                }
                return false;
            });
            
            const dayReminders = day === 1 ? monthReminders : [];
            const dayUpcomingReminders = day === 1 ? monthUpcomingReminders : [];
            const dayUpcoming = day === 1 ? monthUpcoming : [];
            
            const personSuffix = personIndex => {
                const person = personIndex !== null && personIndex !== undefined ? this.members[personIndex]?.name : null;
                return person ? ` (${person})` : '';
            };
            
            const hasAppointment = dayAppointments.length > 0 || dayUpcoming.length > 0;
            const hasMedication = dayMedications.length > 0 || dayReminders.length > 0 || dayUpcomingReminders.length > 0;
            const dayClass = isToday ? 'today' : (hasAppointment || hasMedication ? 'has-appointment' : '');
            
            const dayLabels = [
                ...dayUpcomingReminders.map(appt => {
                    const rawLabel = `Prendre RDV ${appt.title || ''}${personSuffix(appt.personIndex)}`;
                    const safeTitle = this.escapeHtml(rawLabel).replace(/"/g, '&quot;');
                    return `<span class="calendar-event-label reminder" title="${safeTitle}">${safeTitle}</span>`;
                }),
                ...dayReminders.map(order => {
                    const person = this.members[order.personIndex]?.name;
                    const rawLabel = person ? `Prendre RDV ${order.medicationName || ''} (${person})` : `Prendre RDV ${order.medicationName || ''}`;
                    const safeTitle = this.escapeHtml(rawLabel).replace(/"/g, '&quot;');
                    return `<span class="calendar-event-label reminder" title="${safeTitle}">${safeTitle}</span>`;
                }),
                ...dayUpcoming.map(appt => {
                    const rawLabel = `${appt.title || ''}${personSuffix(appt.personIndex)}`;
                    const safeTitle = this.escapeHtml(rawLabel).replace(/"/g, '&quot;');
                    return `<span class="calendar-event-label" title="${safeTitle}">${safeTitle}</span>`;
                }),
                ...dayAppointments.map(appt => {
                    const safeTitle = this.escapeHtml(`${appt.title || ''}${personSuffix(appt.personIndex)}`).replace(/"/g, '&quot;');
                    return `<span class="calendar-event-label" title="${safeTitle}">${safeTitle}</span>`;
                }),
                ...dayMedications.map(order => {
                    const person = this.members[order.personIndex]?.name;
                    const rawLabel = person ? `${order.medicationName || ''} (${person})` : (order.medicationName || '');
                    const safeTitle = this.escapeHtml(rawLabel).replace(/"/g, '&quot;');
                    return `<span class="calendar-event-label medication" title="${safeTitle}">${safeTitle}</span>`;
                })
            ].join('');
            
            html += `
                <div class="calendar-day ${dayClass}">
                    <span>${day}</span>
                    ${dayLabels ? `<div class="calendar-day-appointments">${dayLabels}</div>` : ''}
                </div>
            `;
        }
        
        container.innerHTML = html;
    }
    
    pdfTextHex(value) {
        const special = {
            '€': 128, '‘': 145, '’': 146, '“': 147, '”': 148,
            '•': 149, '–': 150, '—': 151, '…': 133, 'œ': 156, 'Œ': 140
        };
        let hex = '';
        const text = String(value ?? '').replace(/[\r\n\t]+/g, ' ');
        for (const char of text) {
            const code = char.codePointAt(0);
            let byte = special[char];
            if (byte === undefined && ((code >= 32 && code <= 126) || (code >= 160 && code <= 255))) {
                byte = code;
            }
            if (byte === undefined) byte = 63;
            hex += byte.toString(16).padStart(2, '0').toUpperCase();
        }
        return `<${hex}>`;
    }

    pdfWrapText(value, maxChars) {
        const words = String(value ?? '').split(/\s+/).filter(Boolean);
        const lines = [];
        let current = '';
        words.forEach(word => {
            if (word.length > maxChars) {
                if (current) {
                    lines.push(current);
                    current = '';
                }
                for (let index = 0; index < word.length; index += maxChars) {
                    const part = word.slice(index, index + maxChars);
                    if (part.length === maxChars) lines.push(part);
                    else current = part;
                }
                return;
            }
            const candidate = current ? `${current} ${word}` : word;
            if (candidate.length > maxChars && current) {
                lines.push(current);
                current = word;
            } else {
                current = candidate;
            }
        });
        if (current) lines.push(current);
        return lines.length > 0 ? lines : [''];
    }

    createPdfBlob(pages) {
        const objects = [];
        const pageIds = pages.map((page, index) => 5 + index * 2);
        objects[1] = '<< /Type /Catalog /Pages 2 0 R >>';
        objects[2] = `<< /Type /Pages /Kids [${pageIds.map(id => `${id} 0 R`).join(' ')}] /Count ${pages.length} >>`;
        objects[3] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>';
        objects[4] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>';
        pages.forEach((content, index) => {
            const pageId = pageIds[index];
            const contentId = pageId + 1;
            const stream = `${content}\n`;
            objects[pageId] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentId} 0 R >>`;
            objects[contentId] = `<< /Length ${stream.length} >>\nstream\n${stream}endstream`;
        });
        let pdf = '%PDF-1.4\n';
        const offsets = [0];
        for (let index = 1; index < objects.length; index++) {
            offsets[index] = pdf.length;
            pdf += `${index} 0 obj\n${objects[index]}\nendobj\n`;
        }
        const xrefOffset = pdf.length;
        pdf += `xref\n0 ${objects.length}\n0000000000 65535 f \n`;
        for (let index = 1; index < objects.length; index++) {
            pdf += `${String(offsets[index]).padStart(10, '0')} 00000 n \n`;
        }
        pdf += `trailer\n<< /Size ${objects.length} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;
        return new Blob([pdf], { type: 'application/pdf' });
    }

    getCalendarPdfEvents(year, month) {
        const data = this.getCalendarMonthData(year, month);
        const events = [];
        const personName = personIndex => personIndex !== null && personIndex !== undefined
            ? this.members[personIndex]?.name || ''
            : '';
        const addEvent = (date, time, title, person, location, category, rgb) => {
            if (!date || isNaN(date.getTime())) return;
            events.push({
                sortDate: date.getTime(),
                dateLabel: `${String(date.getDate()).padStart(2, '0')}/${String(date.getMonth() + 1).padStart(2, '0')}/${date.getFullYear()}`,
                timeLabel: time || '',
                title: title || 'Événement',
                person: person || '',
                location: location || '',
                category,
                rgb
            });
        };
        data.monthAppointments.forEach(appt => {
            addEvent(new Date(appt.date), appt.time || '', appt.title || 'Rendez-vous', personName(appt.personIndex), appt.location || '', 'Rendez-vous', [0.161, 0.502, 0.725]);
        });
        data.monthUpcoming.forEach(appt => {
            const targetYear = data.upcomingYear(appt);
            addEvent(new Date(targetYear, appt.targetMonth, 1), 'À planifier', appt.title || 'Rendez-vous', personName(appt.personIndex), '', 'À planifier', [0.608, 0.349, 0.714]);
        });
        data.monthMedications.forEach(order => {
            addEvent(new Date(order.nextOrderDate), '', order.medicationName || 'Médicament', personName(order.personIndex), '', 'Commande', [0.153, 0.682, 0.376]);
        });
        data.monthReminders.forEach(order => {
            const lead = order.reminderMonths ?? 2;
            const nextDate = new Date(order.nextOrderDate);
            const reminderDate = new Date(nextDate.getFullYear(), nextDate.getMonth() - lead, 1);
            addEvent(reminderDate, '', `Prendre RDV ${order.medicationName || ''}`, personName(order.personIndex), '', 'Rappel', [0.902, 0.494, 0.133]);
        });
        data.monthUpcomingReminders.forEach(appt => {
            const reminderDate = new Date(data.upcomingYear(appt), appt.targetMonth - appt.reminderMonths, 1);
            addEvent(reminderDate, '', `Prendre RDV ${appt.title || ''}`, personName(appt.personIndex), '', 'Rappel', [0.902, 0.494, 0.133]);
        });
        return events.sort((a, b) => a.sortDate - b.sortDate || a.title.localeCompare(b.title));
    }

    createCalendarPdf(year, month) {
        const events = this.getCalendarPdfEvents(year, month);
        const pages = [];
        let operations = [];
        let y = 800;
        const primary = '0.424 0.388 1.000';
        const dark = '0.173 0.243 0.314';
        const formatColor = values => values.map(value => value.toFixed(3)).join(' ');
        const startNewPage = () => {
            if (operations.length > 0) pages.push(operations.join('\n'));
            operations = [];
            y = 800;
        };
        const ensureSpace = (needed = 18) => {
            if (y - needed < 42) startNewPage();
        };
        const drawText = (text, font, size, color, x, lineY) => {
            operations.push(`${color} rg`);
            operations.push(`BT /${font} ${size} Tf 1 0 0 1 ${x} ${lineY.toFixed(2)} Tm ${this.pdfTextHex(text)} Tj ET`);
        };
        const addLine = (text, font = 'F1', size = 10, color = dark, x = 42) => {
            ensureSpace(size + 6);
            drawText(text, font, size, color, x, y);
            y -= size + 5;
        };
        const addColumnHeader = () => {
            ensureSpace(20);
            const backgroundY = y - 3;
            operations.push(`0.940 0.940 0.940 rg 42 ${backgroundY.toFixed(2)} 511 18 re f`);
            operations.push(`${primary} rg 42 ${backgroundY.toFixed(2)} 4 18 re f`);
            drawText('Date', 'F2', 9, dark, 52, y);
            drawText('Heure', 'F2', 9, dark, 140, y);
            drawText('Événement', 'F2', 9, dark, 225, y);
            drawText('Type', 'F2', 9, dark, 455, y);
            y -= 20;
        };
        const addEventRow = event => {
            const color = formatColor(event.rgb);
            const background = formatColor(event.rgb.map(value => value * 0.08 + 0.92));
            const details = [event.title, event.person ? `(${event.person})` : '', event.location].filter(Boolean).join(' ');
            const lines = this.pdfWrapText(details, 38);
            lines.forEach((line, index) => {
                ensureSpace(15);
                const backgroundY = y - 3;
                operations.push(`${background} rg 42 ${backgroundY.toFixed(2)} 511 15 re f`);
                operations.push(`${color} rg 42 ${backgroundY.toFixed(2)} 4 15 re f`);
                if (index === 0) {
                    drawText(event.dateLabel, 'F1', 9, dark, 52, y);
                    drawText(event.timeLabel, 'F1', 9, dark, 140, y);
                    drawText(event.category, 'F2', 9, color, 455, y);
                }
                drawText(line, 'F1', 9, dark, 225, y);
                y -= 15;
            });
            y -= 3;
        };

        operations.push(`${primary} rg 42 812 511 4 re f`);
        addLine(`Rendez-vous — ${this.months[month]} ${year}`, 'F2', 18, primary);
        addLine(`Généré le ${new Date().toLocaleDateString('fr-FR')}`, 'F1', 9);
        y -= 10;
        addColumnHeader();
        if (events.length === 0) {
            addLine('Aucun événement ce mois-ci.', 'F1', 10, dark, 52);
        } else {
            events.forEach(event => addEventRow(event));
        }
        if (operations.length > 0) pages.push(operations.join('\n'));

        return {
            blob: this.createPdfBlob(pages),
            fileName: `rendez-vous-${year}-${String(month + 1).padStart(2, '0')}.pdf`,
            title: `Rendez-vous — ${this.months[month]} ${year}`
        };
    }

    setCalendarPdfStatus(message = '', type = '') {
        const element = document.getElementById('calendarPdfStatus');
        if (!element) return;
        element.textContent = message;
        element.classList.toggle('error', type === 'error');
        element.classList.toggle('success', type === 'success');
    }

    downloadCalendarPdf(blob, fileName) {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    async exportCalendarPdf() {
        const year = this.currentCalendarDate.getFullYear();
        const month = this.currentCalendarDate.getMonth();
        const { blob, fileName, title } = this.createCalendarPdf(year, month);
        const fallbackDownload = () => {
            this.downloadCalendarPdf(blob, fileName);
            this.setCalendarPdfStatus('PDF téléchargé. Joignez-le à votre message WhatsApp.', 'success');
        };
        if (typeof File === 'undefined' || typeof navigator === 'undefined' || !navigator.share) {
            fallbackDownload();
            return;
        }
        const file = new File([blob], fileName, { type: 'application/pdf' });
        let canShareFiles = false;
        try {
            canShareFiles = navigator.canShare ? navigator.canShare({ files: [file] }) : true;
        } catch (error) {
            canShareFiles = false;
        }
        if (!canShareFiles) {
            fallbackDownload();
            return;
        }
        try {
            await navigator.share({ title, text: title, files: [file] });
            this.setCalendarPdfStatus('Partage ouvert. Choisissez WhatsApp ou votre application de chat.', 'success');
        } catch (error) {
            if (error.name === 'AbortError') return;
            this.downloadCalendarPdf(blob, fileName);
            this.setCalendarPdfStatus('Partage impossible : le PDF a été téléchargé.', 'error');
        }
    }

    navigateCalendar(direction) {
        this.currentCalendarDate.setMonth(this.currentCalendarDate.getMonth() + direction);
        this.renderCalendar();
    }
    
    // ===== House Tasks Management =====
    switchTaskTab(tab) {
        this.currentTaskTab = tab;

        document.querySelectorAll('.task-tab-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.tab === tab);
        });

        document.querySelectorAll('.task-tab-pane').forEach(pane => {
            pane.classList.toggle('active', pane.id === tab);
        });

        if (tab === 'task-list') {
            this.renderTasks();
        } else if (tab === 'task-planning') {
            this.renderDistribution();
        }
    }

    populateTaskAssignee(selectedIndex = null) {
        const select = document.getElementById('taskAssignee');
        if (!select) return;

        select.innerHTML = '<option value="">Automatique (répartition libre)</option>' +
            this.members.map((member, index) => `
                <option value="${index}" ${selectedIndex === index ? 'selected' : ''}>${this.escapeHtml(member.name)}</option>
            `).join('');
    }

    populateTaskDependsOn(selectedId = null, excludeIndex = null) {
        const select = document.getElementById('taskDependsOn');
        if (!select) return;

        select.innerHTML = '<option value="">Aucune dépendance</option>' +
            this.houseTasks.map((task, index) => {
                if (index === excludeIndex) return '';
                return `<option value="${task.id}" ${selectedId === task.id ? 'selected' : ''}>${this.escapeHtml(task.title)}</option>`;
            }).join('');
    }

    renderTaskPreferences(selected = {}) {
        const container = document.getElementById('taskPreferencesContainer');
        if (!container) return;

        if (this.members.length === 0) {
            container.innerHTML = '<small class="form-hint">Ajoutez d\'abord des membres dans la section Admin.</small>';
            return;
        }

        container.innerHTML = this.members.map((member, index) => {
            const pref = selected[index] || 'neutre';
            return `
                <div class="pref-row">
                    <span class="pref-name">${this.escapeHtml(member.name)}</span>
                    <select class="pref-select" data-member-index="${index}">
                        <option value="neutre" ${pref === 'neutre' ? 'selected' : ''}>Neutre</option>
                        <option value="prefer" ${pref === 'prefer' ? 'selected' : ''}>👍 Préfère</option>
                        <option value="avoid" ${pref === 'avoid' ? 'selected' : ''}>👎 Évite</option>
                    </select>
                </div>
            `;
        }).join('');
    }

    openTaskForm(task = null, index = null) {
        const overlay = document.getElementById('houseTaskFormOverlay');
        this.populateTaskAssignee(task ? task.personIndex : null);
        this.populateTaskDependsOn(task ? task.dependsOn : null, index);
        this.renderTaskPreferences(task ? (task.preferences || {}) : {});

        if (task) {
            this.currentEditIndex = index;
            this.currentEditType = 'houseTask';
            document.getElementById('houseTaskFormTitle').textContent = 'Modifier la tâche ménagère';
            document.getElementById('taskTitle').value = task.title || '';
            document.getElementById('taskRecurrence').value = task.recurrence || 'quotidienne';
            document.getElementById('taskDuration').value = task.duration || 15;
            document.getElementById('taskMinAge').value = task.minAge || 0;
            document.getElementById('taskPriority').value = task.priority || 2;
        } else {
            this.currentEditIndex = null;
            this.currentEditType = null;
            document.getElementById('houseTaskFormTitle').textContent = 'Ajouter une tâche ménagère';
            document.getElementById('taskTitle').value = '';
            document.getElementById('taskRecurrence').value = 'quotidienne';
            document.getElementById('taskDuration').value = 15;
            document.getElementById('taskMinAge').value = 0;
            document.getElementById('taskPriority').value = 2;
        }

        overlay.classList.add('active');
    }

    saveTask() {
        const title = document.getElementById('taskTitle').value.trim();
        const recurrence = document.getElementById('taskRecurrence').value;
        const duration = parseInt(document.getElementById('taskDuration').value) || 15;
        const minAge = parseInt(document.getElementById('taskMinAge').value) || 0;
        const priority = parseInt(document.getElementById('taskPriority').value) || 2;
        const personValue = document.getElementById('taskAssignee').value;
        const personIndex = personValue === '' ? null : parseInt(personValue);
        const dependsValue = document.getElementById('taskDependsOn').value;
        const dependsOn = dependsValue === '' ? null : parseInt(dependsValue);
        const preferences = {};
        document.querySelectorAll('#taskPreferencesContainer .pref-select').forEach(select => {
            const memberIndex = parseInt(select.dataset.memberIndex);
            if (select.value === 'prefer' || select.value === 'avoid') {
                preferences[memberIndex] = select.value;
            }
        });

        if (!title) {
            alert('Veuillez entrer un titre pour la tâche');
            return;
        }

        if (duration < 5 || duration > 120) {
            alert('La durée doit être comprise entre 5 et 120 minutes');
            return;
        }

        const task = { id: Date.now(), title, recurrence, duration, minAge, priority, personIndex, dependsOn, preferences };

        if (this.currentEditIndex !== null && this.currentEditType === 'houseTask') {
            task.id = this.houseTasks[this.currentEditIndex].id;
            this.houseTasks[this.currentEditIndex] = task;
        } else {
            this.houseTasks.push(task);
        }

        this.distribution = null;
        this.saveData();
        this.closeAllForms();
        this.renderTasks();
        this.renderDistribution();
    }

    deleteTask(index) {
        if (confirm('Êtes-vous sûr de vouloir supprimer cette tâche ?')) {
            this.houseTasks.splice(index, 1);
            this.distribution = null;
            this.saveData();
            this.renderTasks();
            this.renderDistribution();
        }
    }

    editTask(index) {
        this.openTaskForm(this.houseTasks[index], index);
    }

    renderTasks() {
        const container = document.getElementById('houseTasksList');

        if (this.houseTasks.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-tasks"></i>
                    <p>Aucune tâche ménagère ajoutée pour l'instant</p>
                </div>
            `;
            return;
        }

        container.innerHTML = this.houseTasks.map((task, index) => {
            const priorityClass = `priority-${task.priority}`;
            const priorityLabel = this.priorityLabels[task.priority] || 'Moyenne';
            const recurrenceLabel = this.recurrenceLabels[task.recurrence] || 'Tous les jours';

            return `
            <div class="task-card ${priorityClass}">
                <div class="task-header">
                    <span class="task-name">${this.escapeHtml(task.title)}</span>
                    <div class="card-actions">
                        <button class="btn-edit" onclick="app.editTask(${index})">
                            <i class="fas fa-edit"></i> Modifier
                        </button>
                        <button class="btn-delete" onclick="app.deleteTask(${index})">
                            <i class="fas fa-trash"></i> Supprimer
                        </button>
                    </div>
                </div>
                <div class="task-info">
                    <div class="info-item">
                        <i class="fas fa-sync-alt"></i>
                        <span><strong>Récurrence:</strong> ${recurrenceLabel}</span>
                    </div>
                    <div class="info-item">
                        <i class="fas fa-clock"></i>
                        <span><strong>Durée:</strong> ${task.duration} min</span>
                    </div>
                    <div class="info-item">
                        <i class="fas fa-child"></i>
                        <span><strong>Âge minimum:</strong> ${task.minAge} ans</span>
                    </div>
                    ${task.personIndex != null && this.members[task.personIndex] ? `
                    <div class="info-item">
                        <i class="fas fa-user-lock"></i>
                        <span><strong>Dédiée à:</strong> ${this.escapeHtml(this.members[task.personIndex].name)}</span>
                    </div>
                    ` : ''}
                    ${task.dependsOn != null && this.houseTasks.some(t => t.id === task.dependsOn) ? `
                    <div class="info-item">
                        <i class="fas fa-link"></i>
                        <span><strong>Après:</strong> ${this.escapeHtml((this.houseTasks.find(t => t.id === task.dependsOn) || {}).title || '')}</span>
                    </div>
                    ` : ''}
                    ${task.preferences && Object.keys(task.preferences).length > 0 ? `
                    <div class="info-item">
                        <i class="fas fa-thumbs-up"></i>
                        <span><strong>Préférences:</strong> ${Object.entries(task.preferences).map(([idx, pref]) => {
                            const member = this.members[idx];
                            if (!member) return '';
                            return `${pref === 'prefer' ? '👍' : '👎'} ${this.escapeHtml(member.name)}`;
                        }).filter(Boolean).join(', ')}</span>
                    </div>
                    ` : ''}
                    <div class="info-item">
                        <span class="priority-badge ${priorityClass}">${priorityLabel}</span>
                    </div>
                </div>
            </div>
        `}).join('');
    }

    // ===== Task Distribution =====
    getMemberTaskTimeMax(member) {
        if (member.taskTimeMax != null) return member.taskTimeMax;
        return (member.age || 0) >= 18 ? 120 : 60;
    }

    getDailyBudget(member, dayIndex) {
        if ((member.fatigue || 1) === 6) return 0;

        const status = this.getDayStatus(member, dayIndex);
        const fatigueStep = 5;
        const fatiguePenalty = ((member.fatigue || 1) - 1) * fatigueStep;

        if (status === 'En vacances') return 0;
        if (status === 'En sortie') return Math.max(0, 20 - fatiguePenalty);

        const coefficients = { 'En congés': 1, 'Télétravail': 0.5, 'Sur site': 0.25, "À l'école": 0.25 };
        const coefficient = coefficients[status] != null ? coefficients[status] : 0.25;
        const maxTime = this.getMemberTaskTimeMax(member);

        const budget = maxTime * coefficient - fatiguePenalty;

        return Math.max(0, budget);
    }

    getAvailabilityScore(member, dayIndex) {
        const status = this.getDayStatus(member, dayIndex);
        const scores = {
            'En congés': 4,
            'Télétravail': 3,
            'Sur site': 2,
            'En sortie': 2,
            "À l'école": 1,
            'En vacances': 0
        };
        return scores[status] != null ? scores[status] : 2;
    }

    getMemberScore(entry, task, dayIndex) {
        const member = entry.member;
        let score = this.getAvailabilityScore(member, dayIndex) * 2;
        score -= (member.fatigue || 1);
        score -= (member.stress || 1);
        score += entry.remaining / 60;
        if (task.duration >= 30) {
            score += (member.age || 0) / 20;
        }
        return score;
    }

    getTaskDays(task, taskIndex) {
        if (task.recurrence === 'quotidienne') {
            return [0, 1, 2, 3, 4, 5, 6];
        }
        const base = task.id ? task.id % 7 : taskIndex % 7;
        if (task.recurrence === 'bihebdomadaire') {
            return [base, (base + 3) % 7];
        }
        if (task.recurrence === 'bimensuelle') {
            const epochWeek = Math.floor(Date.now() / (7 * 24 * 60 * 60 * 1000));
            return epochWeek % 2 === base % 2 ? [base] : [];
        }
        return [base];
    }

    generateDistribution() {
        if (this.members.length === 0) {
            alert('Ajoutez d\'abord des membres du foyer dans la section Admin');
            return;
        }

        if (this.houseTasks.length === 0) {
            alert('Ajoutez d\'abord des tâches ménagères');
            return;
        }

        const days = [];
        let carry = [];

        this.daysOfWeek.forEach((dayName, dayIndex) => {
            const entries = this.members.map(member => ({
                member,
                remaining: this.getDailyBudget(member, dayIndex),
                assigned: []
            }));

            const scheduled = this.houseTasks
                .map((task, index) => ({ task, weight: task.priority || 2 }))
                .filter(({ task }, index) => this.getTaskDays(task, index).includes(dayIndex));

            const scheduledIds = new Set(scheduled.map(s => s.task.id));
            const carried = carry
                .filter(c => !scheduledIds.has(c.task.id))
                .map(c => ({ task: c.task, weight: c.weight }));

            const dayTasks = scheduled.concat(carried)
                .sort((a, b) =>
                    b.weight - a.weight ||
                    (b.task.duration || 0) - (a.task.duration || 0)
                );

            const unassigned = [];
            const placedIds = new Set();

            const isDedicatedFor = (task, entry) =>
                task.personIndex != null && this.members[task.personIndex] === entry.member;

            const dependencySatisfied = task => {
                if (task.dependsOn == null) return true;
                const prereq = this.houseTasks.find(t => t.id === task.dependsOn);
                if (!prereq) return true;
                if (placedIds.has(prereq.id)) return true;
                const prereqIndex = this.houseTasks.indexOf(prereq);
                return this.getTaskDays(prereq, prereqIndex).some(d => d < dayIndex);
            };

            const dailyBudget = entry => this.getDailyBudget(entry.member, dayIndex);
            const usageRatio = entry => {
                const budget = dailyBudget(entry);
                const used = budget - entry.remaining;
                return budget > 0 ? used / budget : 1;
            };
            const prefRank = (task, entry) => {
                const pref = task.preferences ? task.preferences[this.members.indexOf(entry.member)] : null;
                return pref === 'prefer' ? 0 : (pref === 'avoid' ? 2 : 1);
            };

            let pending = dayTasks.slice();
            let progressed = true;
            while (pending.length > 0 && progressed) {
                progressed = false;
                const stillPending = [];
                pending.forEach(({ task, weight }) => {
                    if (!dependencySatisfied(task)) {
                        stillPending.push({ task, weight });
                        return;
                    }

                    const eligible = entries.filter(entry => {
                        if (entry.remaining < task.duration) return false;
                        if (isDedicatedFor(task, entry)) return true;
                        return (entry.member.age || 0) >= (task.minAge || 0);
                    });

                    if (eligible.length === 0) {
                        stillPending.push({ task, weight });
                        return;
                    }

                    eligible.sort((a, b) => {
                        const rankDiff = (isDedicatedFor(task, a) ? 0 : 1) - (isDedicatedFor(task, b) ? 0 : 1);
                        if (rankDiff !== 0) return rankDiff;
                        const prefDiff = prefRank(task, a) - prefRank(task, b);
                        if (prefDiff !== 0) return prefDiff;
                        const budgetDiff = dailyBudget(a) - dailyBudget(b);
                        if (budgetDiff !== 0) return budgetDiff;
                        const ratioDiff = usageRatio(a) - usageRatio(b);
                        if (ratioDiff !== 0) return ratioDiff;
                        if (a.assigned.length !== b.assigned.length) return a.assigned.length - b.assigned.length;
                        return this.getMemberScore(b, task, dayIndex) - this.getMemberScore(a, task, dayIndex);
                    });

                    const chosen = eligible[0];
                    chosen.assigned.push({ ...task, done: false });
                    chosen.remaining -= task.duration;
                    placedIds.add(task.id);
                    progressed = true;
                });
                pending = stillPending;
            }

            pending.forEach(({ task, weight }) => {
                unassigned.push({ task, waited: weight - (task.priority || 2) });
            });

            carry = unassigned
                .filter(u => u.task.recurrence !== 'quotidienne')
                .map(u => ({ task: u.task, weight: (u.task.priority || 2) + u.waited + 1 }));

            days.push({ dayName, dayIndex, entries, unassigned });
        });

        this.distribution = {
            generatedAt: new Date().toISOString(),
            days
        };

        this.saveData();
        this.switchTaskTab('task-planning');
        this.renderDistribution();
    }

    renderDistribution() {
        const container = document.getElementById('distributionContainer');

        if (!this.isValidDistribution(this.distribution)) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-random"></i>
                    <p>Cliquez sur "Répartir les tâches" pour générer le planning hebdomadaire</p>
                </div>
            `;
            return;
        }

        const totals = this.distribution.days.reduce((acc, day) => {
            day.entries.forEach(entry => {
                entry.assigned.forEach(task => {
                    acc.total++;
                    if (task.done) acc.done++;
                });
            });
            return acc;
        }, { total: 0, done: 0 });
        const percent = totals.total > 0 ? Math.round((totals.done / totals.total) * 100) : 0;

        container.innerHTML = `
            <div class="distribution-progress">
                <i class="fas fa-check-double"></i>
                <strong>${totals.done} / ${totals.total}</strong>
                <span>tâches réalisées cette semaine</span>
                <div class="budget-bar">
                    <div class="budget-fill" style="width: ${percent}%"></div>
                </div>
                <span class="budget-label">${percent}%</span>
            </div>
            <p class="distribution-meta">
                <i class="fas fa-info-circle"></i>
                Répartition générée le ${new Date(this.distribution.generatedAt).toLocaleDateString('fr-FR')} —
                budget par jour : temps max de tâches défini par membre, appliqué selon le statut
                (congés 100 %, télétravail 50 %, sur site / école 25 %, sortie 20 min, vacances 0) ; décrémenté de 5 min par palier de fatigue à partir du niveau 2.
                Les tâches dédiées reviennent en priorité à leur personne ; si celle-ci n'a plus de temps disponible, elles sont réattribuées à un autre membre disponible. La charge est équilibrée : les petits budgets sont remplis en premier et, à budget égal, les tâches se répartissent à charge égale. Les préférences par membre sont respectées (tâches préférées en priorité, tâches évitées en dernier recours). Une tâche dépendante n'est placée qu'après la tâche dont elle dépend (même jour, avant elle, ou jour précédent). Les tâches non journalières non placées sont reportées au lendemain avec +1 de poids, quelle que soit leur priorité.
            </p>
            <div class="distribution-grid">
                ${this.distribution.days.map(day => this.renderDistributionDay(day)).join('')}
            </div>
        `;
    }

    renderDistributionDay(day) {
        const totalAssigned = day.entries.reduce((sum, entry) => sum + entry.assigned.length, 0);

        return `
            <div class="distribution-day ${totalAssigned === 0 && day.unassigned.length === 0 ? 'day-empty' : ''}">
                <h4 class="distribution-day-title">${day.dayName}</h4>
                ${day.entries.map((entry, memberIndex) => this.renderDistributionMember(entry, day.dayIndex, memberIndex)).join('')}
                ${day.unassigned.length > 0 ? `
                    <div class="unassigned-warning">
                        <i class="fas fa-exclamation-triangle"></i>
                        Non attribuées (budget épuisé) :
                        <ul>
                            ${day.unassigned.map(u => {
                                const t = u.task || u;
                                const waited = u.waited || 0;
                                return `<li>${this.escapeHtml(t.title)} (${t.duration} min${waited > 0 ? ` — reportée, poids +${waited}` : ''})</li>`;
                            }).join('')}
                        </ul>
                    </div>
                ` : ''}
            </div>
        `;
    }

    renderDistributionMember(entry, dayIndex, memberIndex) {
        const budget = this.getDailyBudget(entry.member, dayIndex);
        const used = budget - entry.remaining;
        const status = this.getDayStatus(entry.member, dayIndex);
        const statusClass = this.getStatusClass(status);
        const percent = budget > 0 ? Math.min(100, Math.round((used / budget) * 100)) : 100;

        return `
            <div class="distribution-member">
                <div class="distribution-member-header">
                    <span class="distribution-member-name">${this.escapeHtml(entry.member.name)}</span>
                    <span class="status-badge ${statusClass}">${status}</span>
                </div>
                ${entry.assigned.length > 0 ? `
                    <ul class="assigned-tasks">
                        ${entry.assigned.map((task, taskIndex) => `
                            <li class="${task.done ? 'task-done' : ''}">
                                <label class="task-done-label">
                                    <input type="checkbox" ${task.done ? 'checked' : ''}
                                        onclick="app.toggleTaskDone(${dayIndex}, ${memberIndex}, ${taskIndex})">
                                    <i class="fas fa-broom"></i>
                                    <span class="assigned-title">${this.escapeHtml(task.title)}</span>
                                </label>
                                <span class="assigned-duration">${task.duration} min</span>
                            </li>
                        `).join('')}
                    </ul>
                ` : '<p class="no-task">Aucune tâche</p>'}
                <div class="budget-info">
                    <div class="budget-bar">
                        <div class="budget-fill" style="width: ${percent}%"></div>
                    </div>
                    <span class="budget-label">${used} / ${budget} min</span>
                </div>
            </div>
        `;
    }

    // ===== Comptes : multi-comptes =====
    getAccountYears() {
        const years = new Set(
            this.accountEntries
                .map(entry => (entry.date || '').slice(0, 4))
                .filter(year => /^\d{4}$/.test(year))
        );
        years.add(String(new Date().getFullYear()));
        return [...years].sort().reverse();
    }

    renderAccountFilters() {
        const yearSelect = document.getElementById('accountFilterYear');
        if (yearSelect) {
            const optionsHtml = `<option value="all">Toutes les ann\u00e9es</option>` +
                this.getAccountYears().map(year => `<option value="${year}">${year}</option>`).join('');
            if (yearSelect.innerHTML !== optionsHtml) {
                yearSelect.innerHTML = optionsHtml;
            }
            yearSelect.value = this.accountEntryFilters.year;
            if (yearSelect.value !== this.accountEntryFilters.year) {
                this.accountEntryFilters.year = 'all';
                yearSelect.value = 'all';
            }
        }

        const monthSelect = document.getElementById('accountFilterMonth');
        if (monthSelect) {
            const optionsHtml = `<option value="all">Tous les mois</option>` +
                this.monthNames.map((name, index) =>
                    `<option value="${String(index + 1).padStart(2, '0')}">${name}</option>`
                ).join('');
            if (monthSelect.innerHTML !== optionsHtml) {
                monthSelect.innerHTML = optionsHtml;
            }
            monthSelect.value = this.accountEntryFilters.month;
        }

        const typeSelect = document.getElementById('accountFilterType');
        if (typeSelect) {
            typeSelect.value = this.accountEntryFilters.type;
        }

        const categorySelect = document.getElementById('accountFilterCategory');
        if (categorySelect) {
            const optionsHtml = `<option value="all">Toutes les catégories</option>` +
                this.accountCategories.map(category =>
                    `<option value="${this.escapeHtml(category)}">${this.escapeHtml(category)}</option>`
                ).join('');
            if (categorySelect.innerHTML !== optionsHtml) {
                categorySelect.innerHTML = optionsHtml;
            }
            categorySelect.value = this.accountEntryFilters.category;
            if (categorySelect.value !== this.accountEntryFilters.category) {
                this.accountEntryFilters.category = 'all';
                categorySelect.value = 'all';
            }
        }
    }

    migrateAccountBaseBalances() {
        const stored = this.loadStoredData('accountBaseBalances', null);
        if (stored && typeof stored === 'object' && !Array.isArray(stored)) {
            const balances = {};
            this.accounts.forEach(name => {
                balances[name] = Number(stored[name]) || 0;
            });
            return balances;
        }
        const legacy = Number(this.loadStoredData('accountBaseBalance', 0)) || 0;
        const balances = {};
        this.accounts.forEach(name => {
            balances[name] = 0;
        });
        balances['Compte commun'] = legacy;
        localStorage.removeItem('accountBaseBalance');
        return balances;
    }

    migrateAccountEntries(entries) {
        return (Array.isArray(entries) ? entries : []).map(entry => ({
            ...entry,
            account: this.accounts.includes(entry.account) ? entry.account : 'Compte commun',
            toAccount: entry.toAccount && this.accounts.includes(entry.toAccount) ? entry.toAccount : null,
            type: ['depense', 'epargne', 'virement'].includes(entry.type) ? entry.type : 'depense',
            category: entry.category || (entry.type === 'virement' ? 'Virements' : this.accountCategories[0])
        }));
    }

    getAccountTotals(account = this.currentAccount) {
        const depenses = this.accountEntries
            .filter(entry => (entry.type === 'depense' && entry.account === account) || (entry.type === 'virement' && entry.account === account))
            .reduce((sum, entry) => sum + entry.amount, 0);
        const epargnes = this.accountEntries
            .filter(entry => (entry.type === 'epargne' && entry.account === account) || (entry.type === 'virement' && entry.toAccount === account))
            .reduce((sum, entry) => sum + entry.amount, 0);
        return { depenses, epargnes };
    }

    getAccountNetFromEntries(account = this.currentAccount) {
        const { depenses, epargnes } = this.getAccountTotals(account);
        return epargnes - depenses;
    }

    getAccountTotal(account = this.currentAccount) {
        return (this.accountBaseBalances[account] || 0) + this.getAccountNetFromEntries(account);
    }

    formatMoney(value) {
        return Number(value).toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' });
    }

    switchAccountsTab(tab) {
        if (tab === 'accountRecap' || tab === 'accountStats') {
            this.currentAccountsTab = tab;
        } else {
            if (this.accounts.includes(tab)) {
                this.currentAccount = tab;
            }
            if (!this.accounts.includes(this.currentAccount)) {
                this.currentAccount = this.accounts[0];
            }
            this.currentAccountsTab = 'accountDetails';
        }
        this.accountBalanceEditMode = false;
        this.renderAccountTabs();

        document.querySelectorAll('.accounts-tab-pane').forEach(pane => {
            pane.classList.toggle('active', pane.id === this.currentAccountsTab);
        });

        this.renderAccountDetails();
        this.renderAccountsRecap();
        this.renderAccountStats();
    }

    renderAccountTabs() {
        const container = document.getElementById('accountsTabs');
        if (!container) return;

        container.innerHTML = this.accounts.map(account => `
            <button class="accounts-tab-btn ${this.currentAccountsTab === 'accountDetails' && this.currentAccount === account ? 'active' : ''}" data-tab="${this.escapeHtml(account)}">
                <i class="fas fa-wallet"></i>
                <span>${this.escapeHtml(account)}</span>
            </button>
        `).join('') + `
            <button class="accounts-tab-btn ${this.currentAccountsTab === 'accountRecap' ? 'active' : ''}" data-tab="accountRecap">
                <i class="fas fa-chart-pie"></i>
                <span>R\u00e9capitulatif</span>
            </button>
            <button class="accounts-tab-btn ${this.currentAccountsTab === 'accountStats' ? 'active' : ''}" data-tab="accountStats">
                <i class="fas fa-arrow-trend-up"></i>
                <span>Statistiques</span>
            </button>
        `;
    }

    renderAccountDetails() {
        const account = this.currentAccount;
        this.renderAccountFilters();
        const balanceCard = document.getElementById('accountBalanceCard');
        if (balanceCard) {
            if (this.accountBalanceEditMode) {
                balanceCard.innerHTML = `
                    <div class="account-balance-edit">
                        <label for="accountBalanceInput">Total \u2014 ${this.escapeHtml(account)}</label>
                        <input type="number" id="accountBalanceInput" step="0.01" value="${this.getAccountTotal(account).toFixed(2)}">
                        <div class="account-balance-edit-actions">
                            <button class="btn-secondary" onclick="app.cancelAccountBalanceEdit()">Annuler</button>
                            <button class="btn-primary" onclick="app.saveAccountBalance()">Valider</button>
                        </div>
                    </div>
                `;
                const input = document.getElementById('accountBalanceInput');
                input?.focus();
                input?.select();
                input?.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter') {
                        this.saveAccountBalance();
                    }
                });
            } else {
                const total = this.getAccountTotal(account);
                const { depenses, epargnes } = this.getAccountTotals(account);
                balanceCard.innerHTML = `
                    <span class="account-balance-label">Total \u2014 ${this.escapeHtml(account)}</span>
                    <span class="account-balance-value ${total < 0 ? 'negative' : ''}">${this.formatMoney(total)}</span>
                    <span class="account-balance-meta">
                        D\u00e9part (manuel) : ${this.formatMoney(this.accountBaseBalances[account] || 0)}
                        \u00b7 \u00c9pargnes enregistr\u00e9es : +${this.formatMoney(epargnes)}
                        \u00b7 D\u00e9penses enregistr\u00e9es : -${this.formatMoney(depenses)}
                    </span>
                `;
            }
        }

        const container = document.getElementById('accountEntriesList');
        if (!container) return;

        const accountEntries = this.accountEntries
            .map((entry, index) => ({ entry, index }))
            .filter(({ entry }) => entry.account === account || entry.toAccount === account)
            .sort((a, b) => (b.entry.date || '').localeCompare(a.entry.date || ''));

        const filters = this.accountEntryFilters;
        const filteredEntries = accountEntries.filter(({ entry }) => {
            if (filters.year !== 'all' && (entry.date || '').slice(0, 4) !== filters.year) return false;
            if (filters.month !== 'all' && (entry.date || '').slice(5, 7) !== filters.month) return false;
            if (filters.type !== 'all' && entry.type !== filters.type) return false;
            const categoryFilter = filters.category || 'all';
            if (categoryFilter !== 'all' && (entry.category || '') !== categoryFilter) return false;
            return true;
        });

        if (accountEntries.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-wallet"></i>
                    <p>Aucune op\u00e9ration enregistr\u00e9e sur ${this.escapeHtml(account)} pour l'instant</p>
                </div>
            `;
            return;
        }

        if (filteredEntries.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-filter"></i>
                    <p>Aucune op\u00e9ration ne correspond aux filtres s\u00e9lectionn\u00e9s</p>
                </div>
            `;
            return;
        }

        container.innerHTML = filteredEntries.map(({ entry, index }) => {
            let typeClass, typeLabel, amountSign, extraInfo = '';
            if (entry.type === 'virement') {
                const outgoing = entry.account === account;
                typeClass = 'virement';
                typeLabel = outgoing ? 'Virement' : 'Virement re\u00e7u';
                amountSign = outgoing ? '-' : '+';
                extraInfo = outgoing
                    ? `vers ${this.escapeHtml(entry.toAccount || '')}`
                    : `depuis ${this.escapeHtml(entry.account || '')}`;
            } else {
                const isEpargne = entry.type === 'epargne';
                typeClass = isEpargne ? 'epargne' : 'depense';
                typeLabel = isEpargne ? '\u00c9pargne' : 'D\u00e9pense';
                amountSign = isEpargne ? '+' : '-';
            }
            const icon = this.accountCategoryIcons[entry.category]
                || (entry.type === 'virement' ? 'fa-arrow-right-arrow-left' : 'fa-tag');
            const dateLabel = entry.date ? this.formatDate(entry.date) : 'Date inconnue';
            return `
            <div class="account-entry-card">
                <div class="account-entry-icon"><i class="fas ${icon}"></i></div>
                <div class="account-entry-info">
                    <span class="entry-badge ${typeClass}">${typeLabel}</span>
                    ${entry.type !== 'virement' ? `<span class="entry-category">${this.escapeHtml(entry.category)}</span>` : ''}
                    ${entry.label ? `<span class="entry-label">${this.escapeHtml(entry.label)}</span>` : ''}
                    ${extraInfo ? `<span class="entry-label"><i class="fas fa-arrow-right-arrow-left"></i> ${extraInfo}</span>` : ''}
                    <span class="entry-date"><i class="fas fa-calendar-day"></i> ${dateLabel}</span>
                </div>
                <div class="account-entry-right">
                    <span class="entry-amount ${typeClass}">${amountSign}${this.formatMoney(entry.amount)}</span>
                    <div class="card-actions">
                        <button class="btn-edit" onclick="app.editAccountEntry(${index})">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn-delete" onclick="app.deleteAccountEntry(${index})">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            </div>
        `}).join('');
    }

    cancelAccountBalanceEdit() {
        this.accountBalanceEditMode = false;
        this.renderAccountDetails();
    }

    saveAccountBalance() {
        const input = document.getElementById('accountBalanceInput');
        if (!input) return;

        const value = Number(input.value);
        if (isNaN(value)) {
            alert('Veuillez entrer un total valide');
            return;
        }

        this.accountBaseBalances[this.currentAccount] = value - this.getAccountNetFromEntries(this.currentAccount);
        this.accountBalanceEditMode = false;
        this.saveData();
        this.renderAccountDetails();
    }

    populateAccountSelects() {
        const accountSelect = document.getElementById('accountEntryAccount');
        if (accountSelect && accountSelect.options.length === 0) {
            accountSelect.innerHTML = this.accounts.map(name =>
                `<option value="${this.escapeHtml(name)}">${this.escapeHtml(name)}</option>`
            ).join('');
        }
        const categorySelect = document.getElementById('accountEntryCategory');
        if (categorySelect && categorySelect.options.length === 0) {
            categorySelect.innerHTML = this.accountCategories.map(category =>
                `<option value="${category}">${category}</option>`
            ).join('');
        }
    }

    updateAccountEntryToAccountOptions() {
        const accountSelect = document.getElementById('accountEntryAccount');
        const toSelect = document.getElementById('accountEntryToAccount');
        if (!accountSelect || !toSelect) return;

        const source = accountSelect.value;
        const previous = toSelect.value;
        toSelect.innerHTML = this.accounts
            .filter(name => name !== source)
            .map(name => `<option value="${this.escapeHtml(name)}">${this.escapeHtml(name)}</option>`)
            .join('');
        if (previous && previous !== source && this.accounts.includes(previous)) {
            toSelect.value = previous;
        }
    }

    updateAccountEntryFormVisibility() {
        const typeSelect = document.getElementById('accountEntryType');
        if (!typeSelect) return;
        const isVirement = typeSelect.value === 'virement';
        const categoryGroup = document.getElementById('accountEntryCategoryGroup');
        const toAccountGroup = document.getElementById('accountEntryToAccountGroup');
        if (categoryGroup) categoryGroup.style.display = isVirement ? 'none' : '';
        if (toAccountGroup) toAccountGroup.style.display = isVirement ? '' : 'none';
    }

    openAccountEntryForm(entry = null, index = null) {
        const overlay = document.getElementById('accountEntryFormOverlay');
        this.populateAccountSelects();

        if (entry) {
            this.currentEditIndex = index;
            this.currentEditType = 'accountEntry';
            document.getElementById('accountEntryFormTitle').textContent = 'Modifier l\u2019op\u00e9ration';
            document.getElementById('accountEntryAccount').value = entry.account || this.accounts[0];
            document.getElementById('accountEntryType').value = entry.type || 'depense';
            this.updateAccountEntryToAccountOptions();
            if (entry.toAccount) {
                document.getElementById('accountEntryToAccount').value = entry.toAccount;
            }
            document.getElementById('accountEntryCategory').value =
                entry.category && entry.category !== 'Virements' ? entry.category : this.accountCategories[0];
            document.getElementById('accountEntryLabel').value = entry.label || '';
            document.getElementById('accountEntryAmount').value = entry.amount ?? '';
            document.getElementById('accountEntryDate').value = entry.date || '';
        } else {
            this.currentEditIndex = null;
            this.currentEditType = null;
            document.getElementById('accountEntryFormTitle').textContent = 'Ajouter une op\u00e9ration';
            document.getElementById('accountEntryAccount').value = this.currentAccount;
            document.getElementById('accountEntryType').value = 'depense';
            this.updateAccountEntryToAccountOptions();
            document.getElementById('accountEntryCategory').value = this.accountCategories[0];
            document.getElementById('accountEntryLabel').value = '';
            document.getElementById('accountEntryAmount').value = '';
            document.getElementById('accountEntryDate').value = new Date().toISOString().slice(0, 10);
        }

        this.updateAccountEntryFormVisibility();
        overlay.classList.add('active');
    }

    saveAccountEntry() {
        const account = document.getElementById('accountEntryAccount').value;
        const type = document.getElementById('accountEntryType').value;
        const toAccount = type === 'virement'
            ? document.getElementById('accountEntryToAccount').value
            : null;
        const category = type === 'virement'
            ? 'Virements'
            : document.getElementById('accountEntryCategory').value;
        const label = document.getElementById('accountEntryLabel').value.trim();
        const amount = document.getElementById('accountEntryAmount').value;
        const date = document.getElementById('accountEntryDate').value;

        if (!account) {
            alert('Veuillez s\u00e9lectionner un compte');
            return;
        }
        if (type === 'virement' && (!toAccount || toAccount === account)) {
            alert('Veuillez s\u00e9lectionner un compte de destination diff\u00e9rent du compte d\u2019origine');
            return;
        }
        if (type !== 'virement' && !category) {
            alert('Veuillez s\u00e9lectionner une cat\u00e9gorie');
            return;
        }
        if (amount === '' || Number(amount) < 0) {
            alert('Veuillez entrer un montant valide');
            return;
        }
        if (!date) {
            alert('Veuillez s\u00e9lectionner une date');
            return;
        }

        const entry = { type, account, toAccount, category, label, amount: Number(amount), date };

        if (this.currentEditIndex !== null && this.currentEditType === 'accountEntry') {
            this.accountEntries[this.currentEditIndex] = entry;
        } else {
            this.accountEntries.push(entry);
        }

        this.saveData();
        this.closeAllForms();
        this.renderAccountDetails();
        this.renderAccountsRecap();
    }

    editAccountEntry(index) {
        this.openAccountEntryForm(this.accountEntries[index], index);
    }

    deleteAccountEntry(index) {
        if (confirm('\u00cates-vous s\u00fbr de vouloir supprimer cette op\u00e9ration ?')) {
            this.accountEntries.splice(index, 1);
            this.saveData();
            this.renderAccountDetails();
            this.renderAccountsRecap();
        }
    }

    // ===== Import de relevé bancaire (CSV) =====

    openCsvImport() {
        const overlay = document.getElementById('csvImportOverlay');
        if (!overlay) return;

        const accountSelect = document.getElementById('csvImportAccount');
        accountSelect.innerHTML = this.accounts
            .map(a => `<option value="${this.escapeHtml(a)}">${this.escapeHtml(a)}</option>`)
            .join('');
        accountSelect.value = this.currentAccount;

        const currentYear = new Date().getFullYear();
        const yearSelect = document.getElementById('csvImportYear');
        const years = [];
        for (let y = currentYear + 1; y >= currentYear - 10; y--) years.push(y);
        yearSelect.innerHTML = years
            .map(y => `<option value="${y}">${y}</option>`)
            .join('');
        yearSelect.value = String(currentYear);

        const categorySelect = document.getElementById('csvImportCategory');
        categorySelect.innerHTML = `<option value="auto">Automatique (d'après l'historique)</option>` +
            this.accountCategories
                .map(c => `<option value="${this.escapeHtml(c)}">${this.escapeHtml(c)}</option>`)
                .join('');
        categorySelect.value = 'auto';

        document.getElementById('csvImportFile').value = '';
        const status = document.getElementById('csvImportStatus');
        status.textContent = '';
        status.className = 'csv-import-status';
        document.getElementById('csvImportPreview').innerHTML = '';
        document.getElementById('csvImportConfirmBtn').disabled = true;
        this.csvImportRawText = '';
        this.csvImportEntries = [];

        overlay.classList.add('active');
    }

    closeCsvImport() {
        document.getElementById('csvImportOverlay')?.classList.remove('active');
        this.csvImportRawText = '';
        this.csvImportEntries = [];
    }

    async handleCsvImportFile(input) {
        const file = input.files && input.files[0];
        const status = document.getElementById('csvImportStatus');
        document.getElementById('csvImportPreview').innerHTML = '';
        document.getElementById('csvImportConfirmBtn').disabled = true;
        this.csvImportRawText = '';
        this.csvImportEntries = [];
        if (!file) return;

        status.className = 'csv-import-status';
        status.textContent = 'Lecture du fichier en cours…';
        try {
            const text = await file.text();
            this.csvImportRawText = text;
            this.buildCsvImportPreview();
        } catch (err) {
            console.error('Erreur lecture CSV :', err);
            status.className = 'csv-import-status error';
            status.textContent = `Impossible de lire ce fichier CSV : ${err && err.message ? err.message : err}`;
        }
    }

    splitCsvLine(line, delimiter) {
        const cells = [];
        let current = '';
        let inQuotes = false;
        for (let i = 0; i < line.length; i++) {
            const ch = line[i];
            if (inQuotes) {
                if (ch === '"') {
                    if (line[i + 1] === '"') {
                        current += '"';
                        i++;
                    } else {
                        inQuotes = false;
                    }
                } else {
                    current += ch;
                }
            } else if (ch === '"') {
                inQuotes = true;
            } else if (ch === delimiter) {
                cells.push(current);
                current = '';
            } else {
                current += ch;
            }
        }
        cells.push(current);
        return cells.map(c => c.trim());
    }

    normalizeCsvHeader(text) {
        return (text || '')
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .toLowerCase()
            .replace(/\s+/g, ' ')
            .trim();
    }

    detectCsvDelimiter(text) {
        const sample = (text || '').split(/\r?\n/).filter(l => l.trim()).slice(0, 5).join(' ');
        const counts = {
            ';': (sample.match(/;/g) || []).length,
            ',': (sample.match(/,/g) || []).length,
            '\t': (sample.match(/\t/g) || []).length
        };
        let best = ';';
        let bestCount = -1;
        for (const [delimiter, count] of Object.entries(counts)) {
            if (count > bestCount) {
                best = delimiter;
                bestCount = count;
            }
        }
        return bestCount <= 0 ? ';' : best;
    }

    parseCsvDate(cell, defaultYear) {
        const value = (cell || '').trim();
        let match = value.match(/^(\d{4})-(\d{2})-(\d{2})/);
        if (match) {
            const [, y, m, d] = match;
            if (Number(m) < 1 || Number(m) > 12 || Number(d) < 1 || Number(d) > 31) return null;
            return `${y}-${m}-${d}`;
        }
        match = value.match(/^(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?/);
        if (match) {
            const day = match[1].padStart(2, '0');
            const month = match[2].padStart(2, '0');
            if (Number(match[2]) < 1 || Number(match[2]) > 12) return null;
            if (Number(match[1]) < 1 || Number(match[1]) > 31) return null;
            let year = match[3];
            if (year) {
                year = year.length === 2 ? `20${year}` : year;
            } else {
                year = defaultYear || String(new Date().getFullYear());
            }
            return `${year}-${month}-${day}`;
        }
        return null;
    }

    parseCsvAmount(cell) {
        const matches = [...(cell || '').matchAll(/-?\s?\d[\d\u00a0\u202f\s]*,\d{2}|-?\d+\.\d{2}/g)];
        if (matches.length === 0) return null;
        const raw = matches[matches.length - 1][0]
            .replace(/[\u00a0\u202f\s]/g, '')
            .replace(',', '.');
        const value = Number(raw);
        return Number.isFinite(value) ? value : null;
    }

    normalizeCategoryKey(label) {
        return (label || '')
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .toLowerCase()
            .replace(/\d{2}\/\d{2}(\/\d{2,4})?/g, ' ')
            .replace(/\d{4}-\d{2}-\d{2}/g, ' ')
            .replace(/\d{3,}/g, ' ')
            .replace(/[^a-z0-9]+/g, ' ')
            .trim()
            .replace(/\s+/g, ' ');
    }

    // Retrouve la catégorie d'une opération déjà enregistrée avec un libellé équivalent
    // (dates et références numériques du libellé ignorées) ; sinon « À catégoriser »
    findCategoryForLabel(label) {
        const key = this.normalizeCategoryKey(label);
        if (!key) return 'À catégoriser';
        for (let i = this.accountEntries.length - 1; i >= 0; i--) {
            const entry = this.accountEntries[i];
            if (entry.type === 'virement') continue;
            if (!entry.category || entry.category === 'À catégoriser') continue;
            if (this.normalizeCategoryKey(entry.label) === key) {
                return entry.category;
            }
        }
        return 'À catégoriser';
    }

    parseCsvStatement(text, defaultYear) {
        const lines = (text || '').split(/\r?\n/).filter(line => line.trim().length > 0);
        if (lines.length === 0) return [];
        const delimiter = this.detectCsvDelimiter(text);

        // Recherche de la ligne d'en-tête : Date opération (date, à défaut Date de valeur),
        // Libellé opération / Détail des opérations (libellé), et montant via MONTANT EN EUR ou via les colonnes Débits / Crédit
        let columns = null;
        let startIndex = 0;
        for (let i = 0; i < lines.length; i++) {
            const normalized = this.splitCsvLine(lines[i], delimiter).map(c => this.normalizeCsvHeader(c));
            const opDateIdx = normalized.findIndex(n => n.includes('date operation'));
            const valDateIdx = normalized.findIndex(n => n.includes('date de valeur'));
            const dateIdx = opDateIdx !== -1
                ? opDateIdx
                : valDateIdx !== -1
                    ? valDateIdx
                    : normalized.findIndex(n => n.startsWith('date'));
            const labelIdx = normalized.findIndex(n => n.includes('libelle operation')) !== -1
                ? normalized.findIndex(n => n.includes('libelle operation'))
                : normalized.findIndex(n => n.includes('detail des operations')) !== -1
                    ? normalized.findIndex(n => n.includes('detail des operations'))
                    : normalized.findIndex(n => n.includes('libelle'));
            const debitIdx = normalized.findIndex(n => n.includes('debit'));
            const creditIdx = normalized.findIndex(n => n.includes('credit'));
            const amountIdx = normalized.findIndex(n => n.includes('montant'));
            if (dateIdx !== -1 && (debitIdx !== -1 || creditIdx !== -1 || amountIdx !== -1)) {
                columns = { dateIdx, labelIdx, debitIdx, creditIdx, amountIdx };
                startIndex = i + 1;
                break;
            }
        }

        const entries = [];
        for (let i = startIndex; i < lines.length; i++) {
            const line = lines[i];
            const lower = line.toLowerCase();

            // Lignes ignorées : "titres" (et sections d'opérations sur titres)
            if (/titre/.test(lower)) continue;

            const cells = this.splitCsvLine(line, delimiter);
            let dateCell = '';
            let labelCell = '';
            let amount = null;
            let amountIsDebit = false;
            if (columns) {
                dateCell = cells[columns.dateIdx] || '';
                labelCell = columns.labelIdx !== -1 ? (cells[columns.labelIdx] || '') : '';
                if (columns.creditIdx !== -1) {
                    const credit = this.parseCsvAmount(cells[columns.creditIdx] || '');
                    if (credit !== null && credit !== 0) amount = credit;
                }
                if (amount === null && columns.debitIdx !== -1) {
                    const debit = this.parseCsvAmount(cells[columns.debitIdx] || '');
                    if (debit !== null && debit !== 0) {
                        amount = debit;
                        amountIsDebit = true;
                    }
                }
                if (amount === null && columns.amountIdx !== -1) {
                    amount = this.parseCsvAmount(cells[columns.amountIdx] || '');
                }
            } else {
                // Pas d'en-tête reconnu : détection heuristique des colonnes
                const parsedAmountIdx = cells.reduce((last, c, idx) => (this.parseCsvAmount(c) !== null ? idx : last), -1);
                const parsedDateIdx = cells.findIndex((c, idx) => idx !== parsedAmountIdx && this.parseCsvDate(c, defaultYear) !== null);
                if (parsedDateIdx === -1 || parsedAmountIdx === -1) continue;
                dateCell = cells[parsedDateIdx];
                amount = this.parseCsvAmount(cells[parsedAmountIdx]);
                labelCell = cells.filter((_, idx) => idx !== parsedDateIdx && idx !== parsedAmountIdx).join(' ');
            }

            const date = this.parseCsvDate(dateCell, defaultYear);
            if (!date || amount === null || amount === 0) continue;

            const normalizedLabel = this.normalizeCsvHeader(labelCell);
            if (/^solde/.test(normalizedLabel) || /total des op/.test(normalizedLabel)) continue;

            // Colonne Débits => dépense, colonne Crédit (ou montant positif) => épargne
            const isDepense = amountIsDebit || amount < 0;
            entries.push({
                date,
                label: (labelCell || '').replace(/\s+/g, ' ').trim(),
                amount: Math.abs(amount),
                type: isDepense ? 'depense' : 'epargne'
            });
        }
        return entries;
    }

    buildCsvImportPreview() {
        const status = document.getElementById('csvImportStatus');
        const preview = document.getElementById('csvImportPreview');
        const year = document.getElementById('csvImportYear')?.value || String(new Date().getFullYear());
        const categoryMode = document.getElementById('csvImportCategory')?.value || 'auto';

        const entries = this.parseCsvStatement(this.csvImportRawText, year);
        entries.forEach(entry => {
            entry.category = categoryMode === 'auto'
                ? this.findCategoryForLabel(entry.label)
                : categoryMode;
        });
        this.csvImportEntries = entries;

        if (entries.length === 0) {
            status.className = 'csv-import-status error';
            status.textContent = 'Aucune opération détectée dans ce fichier (colonnes attendues : DATE DE VALEUR, DÉTAIL DES OPÉRATIONS, MONTANT EN EUR).';
            document.getElementById('csvImportConfirmBtn').disabled = true;
            return;
        }

        status.className = 'csv-import-status success';
        status.textContent = `${entries.length} opération(s) détectée(s) dans le relevé. Décochez celles à ignorer puis validez.`;

        preview.innerHTML = entries.map((entry, index) => `
            <label class="csv-import-item">
                <input type="checkbox" checked onchange="app.toggleCsvImportEntry(${index}, this.checked)">
                <span class="csv-import-item-date">${this.formatDate(entry.date)}</span>
                <span class="csv-import-item-label">${this.escapeHtml(entry.label) || '(sans libellé)'}${entry.category ? ` <span class="csv-import-item-category">${this.escapeHtml(entry.category)}</span>` : ''}</span>
                <span class="csv-import-item-amount ${entry.type}">${entry.type === 'depense' ? '-' : '+'}${this.formatMoney(entry.amount)}</span>
            </label>
        `).join('');

        document.getElementById('csvImportConfirmBtn').disabled = false;
    }

    toggleCsvImportEntry(index, checked) {
        if (this.csvImportEntries[index]) {
            this.csvImportEntries[index]._skip = !checked;
        }
    }

    confirmCsvImport() {
        const account = document.getElementById('csvImportAccount')?.value;
        const selected = (this.csvImportEntries || []).filter(entry => !entry._skip);

        if (!account) {
            alert('Veuillez sélectionner un compte cible');
            return;
        }
        if (selected.length === 0) {
            alert('Aucune opération sélectionnée à importer');
            return;
        }

        for (const entry of selected) {
            this.accountEntries.push({
                type: entry.type,
                account,
                toAccount: null,
                category: entry.category || 'À catégoriser',
                label: entry.label,
                amount: entry.amount,
                date: entry.date
            });
        }

        this.saveData();
        this.closeCsvImport();
        this.renderAccountDetails();
        this.renderAccountsRecap();
        this.renderAccountStats();
        alert(`${selected.length} opération(s) importée(s) sur le compte « ${account} ».`);
    }

    // ===== Suppression groupée (selon les filtres actifs) =====

    deleteAccountEntriesFiltered() {
        const account = this.currentAccount;
        const filters = this.accountEntryFilters;
        const indices = [];
        this.accountEntries.forEach((entry, index) => {
            if (entry.account !== account && entry.toAccount !== account) return;
            if (filters.year !== 'all' && (entry.date || '').slice(0, 4) !== filters.year) return;
            if (filters.month !== 'all' && (entry.date || '').slice(5, 7) !== filters.month) return;
            if (filters.type !== 'all' && entry.type !== filters.type) return;
            const categoryFilter = filters.category || 'all';
            if (categoryFilter !== 'all' && (entry.category || '') !== categoryFilter) return;
            indices.push(index);
        });

        if (indices.length === 0) {
            alert('Aucune opération à supprimer sur ce compte avec les filtres actuels.');
            return;
        }

        const scopeParts = [];
        if (filters.year !== 'all') scopeParts.push(`année ${filters.year}`);
        if (filters.month !== 'all') scopeParts.push(`mois ${this.monthNames[Number(filters.month) - 1] || filters.month}`);
        if (filters.type !== 'all') {
            const typeLabels = { depense: 'dépenses', epargne: 'épargnes', virement: 'virements' };
            scopeParts.push(`type ${typeLabels[filters.type] || filters.type}`);
        }
        if ((filters.category || 'all') !== 'all') scopeParts.push(`catégorie ${filters.category}`);
        const scope = scopeParts.length > 0 ? `\nFiltres actifs : ${scopeParts.join(', ')}.` : '';

        if (confirm(`Supprimer ${indices.length} opération(s) du compte « ${account} » ?${scope}\nCette action est irréversible.`)) {
            this.accountEntries = this.accountEntries.filter((_, index) => !indices.includes(index));
            this.saveData();
            this.renderAccountDetails();
            this.renderAccountsRecap();
            this.renderAccountStats();
        }
    }

    getAccountMonths() {
        const months = new Set(
            this.accountEntries
                .map(entry => (entry.date || '').slice(0, 7))
                .filter(month => /^\d{4}-\d{2}$/.test(month))
        );
        const now = new Date();
        months.add(`${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`);
        return [...months].sort().reverse();
    }

    getMonthLabel(month) {
        const [year, monthNumber] = month.split('-').map(Number);
        const label = new Date(year, monthNumber - 1, 1).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
        return label.charAt(0).toUpperCase() + label.slice(1);
    }

    renderAccountsRecap() {
        const monthSelect = document.getElementById('accountRecapMonth');
        const accountSelect = document.getElementById('accountRecapAccount');
        const container = document.getElementById('accountRecapContent');
        if (!monthSelect || !container) return;

        const yearSelect = document.getElementById('accountRecapYear');
        if (yearSelect) {
            const yearOptionsHtml = `<option value="all">Toutes les ann\u00e9es</option>` +
                this.getAccountYears().map(year => `<option value="${year}">${year}</option>`).join('');
            if (yearSelect.innerHTML !== yearOptionsHtml) {
                yearSelect.innerHTML = yearOptionsHtml;
            }
            yearSelect.value = this.currentRecapYear;
            if (yearSelect.value !== this.currentRecapYear) {
                this.currentRecapYear = 'all';
                yearSelect.value = 'all';
            }
        }

        const yearPrefix = this.currentRecapYear === 'all' ? '' : this.currentRecapYear;
        const months = this.getAccountMonths().filter(month =>
            !yearPrefix || month.startsWith(yearPrefix)
        );
        if (this.currentRecapMonth !== 'all' && !months.includes(this.currentRecapMonth)) {
            this.currentRecapMonth = 'all';
        }

        const optionsHtml = `<option value="all">Tous les mois</option>` +
            months.map(month =>
                `<option value="${month}">${this.getMonthLabel(month)}</option>`
            ).join('');
        if (monthSelect.innerHTML !== optionsHtml) {
            monthSelect.innerHTML = optionsHtml;
        }
        monthSelect.value = this.currentRecapMonth;
        if (monthSelect.value !== this.currentRecapMonth) {
            this.currentRecapMonth = 'all';
            monthSelect.value = 'all';
        }

        if (accountSelect && accountSelect.options.length === 0) {
            accountSelect.innerHTML = `<option value="all">Tous les comptes</option>` +
                this.accounts.map(name =>
                    `<option value="${this.escapeHtml(name)}">${this.escapeHtml(name)}</option>`
                ).join('');
        }
        if (accountSelect) {
            accountSelect.value = this.currentRecapAccount;
        }

        const filterAccount = this.currentRecapAccount;
        let monthEntries = this.accountEntries.filter(entry => {
            if (this.currentRecapYear !== 'all' && (entry.date || '').slice(0, 4) !== this.currentRecapYear) return false;
            if (this.currentRecapMonth !== 'all' && (entry.date || '').slice(0, 7) !== this.currentRecapMonth) return false;
            return true;
        });
        if (filterAccount !== 'all') {
            monthEntries = monthEntries.filter(entry =>
                entry.account === filterAccount || entry.toAccount === filterAccount
            );
        }

        const periodLabel = this.currentRecapMonth !== 'all'
            ? this.getMonthLabel(this.currentRecapMonth)
            : (this.currentRecapYear !== 'all'
                ? `l'ann\u00e9e ${this.currentRecapYear}`
                : 'toutes les p\u00e9riodes');
        const scopeLabel = filterAccount === 'all'
            ? periodLabel
            : `${periodLabel} \u2014 ${filterAccount}`;
        const depenseLabel = this.currentRecapMonth !== 'all'
            ? 'D\u00e9penses du mois'
            : (this.currentRecapYear !== 'all' ? `D\u00e9penses ${this.currentRecapYear}` : 'D\u00e9penses totales');
        const epargneLabel = this.currentRecapMonth !== 'all'
            ? '\u00c9pargnes du mois'
            : (this.currentRecapYear !== 'all' ? '\u00c9pargnes ' + this.currentRecapYear : '\u00c9pargnes totales');

        const scopeTotal = filterAccount === 'all'
            ? this.accounts.reduce((sum, name) => sum + this.getAccountTotal(name), 0)
            : this.getAccountTotal(filterAccount);
        const scopeName = filterAccount === 'all' ? 'Tous les comptes' : filterAccount;
        const soldeCard = `
            <div class="recap-summary">
                <div class="recap-card net stats-forecast">
                    <i class="fas fa-wallet"></i>
                    <div class="recap-info">
                        <span class="recap-value">${this.formatMoney(scopeTotal)}</span>
                        <span class="recap-label">Solde actuel \u2014 ${this.escapeHtml(scopeName)}</span>
                    </div>
                </div>
            </div>
        `;

        if (monthEntries.length === 0) {
            container.innerHTML = soldeCard + `
                <div class="empty-state">
                    <i class="fas fa-chart-pie"></i>
                    <p>Aucune op\u00e9ration enregistr\u00e9e pour ${this.escapeHtml(scopeLabel)}</p>
                </div>
            `;
            return;
        }

        const includeVirements = filterAccount !== 'all';
        const depenses = monthEntries
            .filter(entry => entry.type === 'depense'
                || (includeVirements && entry.type === 'virement' && entry.account === filterAccount))
            .reduce((sum, entry) => sum + entry.amount, 0);
        const epargnes = monthEntries
            .filter(entry => entry.type === 'epargne'
                || (includeVirements && entry.type === 'virement' && entry.toAccount === filterAccount))
            .reduce((sum, entry) => sum + entry.amount, 0);

        const perCategory = {};
        const addCategoryAmount = (category, direction, amount) => {
            if (!perCategory[category]) {
                perCategory[category] = { depense: 0, epargne: 0 };
            }
            perCategory[category][direction] += amount;
        };
        monthEntries.forEach(entry => {
            if (entry.type === 'virement') {
                if (!includeVirements) return;
                if (entry.toAccount === filterAccount) {
                    addCategoryAmount('Virements', 'epargne', entry.amount);
                } else if (entry.account === filterAccount) {
                    addCategoryAmount('Virements', 'depense', entry.amount);
                }
                return;
            }
            addCategoryAmount(entry.category, entry.type, entry.amount);
        });

        const categoriesOrder = [...this.accountCategories, 'Virements'];
        const categoryRows = categoriesOrder
            .filter(category => perCategory[category])
            .map(category => {
                const { depense, epargne } = perCategory[category];
                const icon = this.accountCategoryIcons[category] || 'fa-tag';
                return `
                    <tr>
                        <td><i class="fas ${icon}"></i> ${this.escapeHtml(category)}</td>
                        <td class="amount depense">${depense > 0 ? this.formatMoney(depense) : '\u2014'}</td>
                        <td class="amount epargne">${epargne > 0 ? this.formatMoney(epargne) : '\u2014'}</td>
                        <td class="amount">${this.formatMoney(epargne - depense)}</td>
                    </tr>
                `;
            }).join('');

        container.innerHTML = soldeCard + `
            <div class="recap-summary">
                <div class="recap-card depense">
                    <i class="fas fa-arrow-down"></i>
                    <div class="recap-info">
                        <span class="recap-value">${this.formatMoney(depenses)}</span>
                        <span class="recap-label">${depenseLabel}</span>
                    </div>
                </div>
                <div class="recap-card epargne">
                    <i class="fas fa-arrow-up"></i>
                    <div class="recap-info">
                        <span class="recap-value">${this.formatMoney(epargnes)}</span>
                        <span class="recap-label">${epargneLabel}</span>
                    </div>
                </div>
                <div class="recap-card net">
                    <i class="fas fa-scale-balanced"></i>
                    <div class="recap-info">
                        <span class="recap-value">${this.formatMoney(epargnes - depenses)}</span>
                        <span class="recap-label">Variation nette</span>
                    </div>
                </div>
            </div>
            <div class="recap-table-wrap">
                <table class="recap-table">
                    <thead>
                        <tr>
                            <th>Cat\u00e9gorie</th>
                            <th>D\u00e9penses</th>
                            <th>\u00c9pargnes</th>
                            <th>Total</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${categoryRows}
                    </tbody>
                    <tfoot>
                        <tr>
                            <td>Total</td>
                            <td class="amount depense">${this.formatMoney(depenses)}</td>
                            <td class="amount epargne">${this.formatMoney(epargnes)}</td>
                            <td class="amount">${this.formatMoney(epargnes - depenses)}</td>
                        </tr>
                    </tfoot>
                </table>
            </div>
        `;
    }

    computeMonthTotals(entries, filterAccount) {
        const includeVirements = filterAccount !== 'all';
        const depenses = entries
            .filter(entry => entry.type === 'depense'
                || (includeVirements && entry.type === 'virement' && entry.account === filterAccount))
            .reduce((sum, entry) => sum + entry.amount, 0);
        const epargnes = entries
            .filter(entry => entry.type === 'epargne'
                || (includeVirements && entry.type === 'virement' && entry.toAccount === filterAccount))
            .reduce((sum, entry) => sum + entry.amount, 0);
        return { depenses, epargnes, net: epargnes - depenses };
    }

    getNextMonthKey(month) {
        const [year, monthNumber] = month.split('-').map(Number);
        const nextYear = monthNumber === 12 ? year + 1 : year;
        const nextMonth = monthNumber === 12 ? 1 : monthNumber + 1;
        return `${nextYear}-${String(nextMonth).padStart(2, '0')}`;
    }

    updateInflationRate(value) {
        const parsed = Number(value);
        this.inflationRate = Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
        this.renderAccountStats();
    }

    applyInflation(value, years) {
        return value * Math.pow(1 + this.inflationRate / 100, years);
    }

    getNextMonthLabel(month) {
        const [year, monthNumber] = month.split('-').map(Number);
        const label = new Date(year, monthNumber, 1).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
        return label.charAt(0).toUpperCase() + label.slice(1);
    }

    renderAccountStats() {
        const monthSelect = document.getElementById('accountStatsMonth');
        const accountSelect = document.getElementById('accountStatsAccount');
        const container = document.getElementById('accountStatsContent');
        if (!monthSelect || !container) return;

        if (accountSelect && accountSelect.options.length === 0) {
            accountSelect.innerHTML = `<option value="all">Tous les comptes</option>` +
                this.accounts.map(name =>
                    `<option value="${this.escapeHtml(name)}">${this.escapeHtml(name)}</option>`
                ).join('');
        }
        if (accountSelect) {
            accountSelect.value = this.currentStatsAccount;
        }

        const months = this.getAccountMonths().sort();
        if (!months.includes(this.currentStatsMonth)) {
            this.currentStatsMonth = months[months.length - 1];
        }
        const optionsHtml = months.map(month =>
            `<option value="${month}">${this.getMonthLabel(month)}</option>`
        ).join('');
        if (monthSelect.innerHTML !== optionsHtml) {
            monthSelect.innerHTML = optionsHtml;
        }
        monthSelect.value = this.currentStatsMonth;

        const filterAccount = this.currentStatsAccount;
        const scopedEntries = this.accountEntries.filter(entry =>
            filterAccount === 'all' || entry.account === filterAccount || entry.toAccount === filterAccount
        );

        if (scopedEntries.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-arrow-trend-up"></i>
                    <p>Aucune op\u00e9ration enregistr\u00e9e pour les statistiques</p>
                </div>
            `;
            return;
        }

        const historyEntries = scopedEntries.filter(entry =>
            (entry.date || '').slice(0, 7) <= this.currentStatsMonth
        );
        const selectedEntries = scopedEntries.filter(entry =>
            (entry.date || '').slice(0, 7) === this.currentStatsMonth
        );

        const selectedTotals = this.computeMonthTotals(selectedEntries, filterAccount);
        const historyTotals = this.computeMonthTotals(historyEntries, filterAccount);

        const byMonth = {};
        historyEntries.forEach(entry => {
            const key = (entry.date || '').slice(0, 7);
            if (!byMonth[key]) {
                byMonth[key] = [];
            }
            byMonth[key].push(entry);
        });
        const historyMonths = Object.keys(byMonth).sort();
        const monthsCount = historyMonths.length;
        const avgDepenses = monthsCount ? historyTotals.depenses / monthsCount : 0;
        const avgEpargnes = monthsCount ? historyTotals.epargnes / monthsCount : 0;
        const avgNet = monthsCount ? historyTotals.net / monthsCount : 0;

        const currentTotal = filterAccount === 'all'
            ? this.accounts.reduce((sum, name) => sum + this.getAccountTotal(name), 0)
            : this.getAccountTotal(filterAccount);
        const nextMonthLabel = this.getNextMonthLabel(this.currentStatsMonth);

        // Prévision basée sur le même mois des années précédentes, ajustée de l'inflation
        const nextMonthKey = this.getNextMonthKey(this.currentStatsMonth);
        const [nextYear, nextMonthNum] = nextMonthKey.split('-');
        const sameMonthYears = [];
        for (let y = Number(nextYear) - 1; y >= Number(nextYear) - 10; y--) {
            const key = `${y}-${nextMonthNum}`;
            if (!byMonth[key] || byMonth[key].length === 0) continue;
            const totals = this.computeMonthTotals(byMonth[key], filterAccount);
            const yearsAhead = Number(nextYear) - y;
            sameMonthYears.push({
                key,
                label: this.getMonthLabel(key),
                depenses: totals.depenses,
                epargnes: totals.epargnes,
                // Inflation appliquée uniquement aux dépenses (les salaires/épargnes ne sont pas forcément indexés)
                adjustedDepenses: this.applyInflation(totals.depenses, yearsAhead),
                adjustedEpargnes: totals.epargnes
            });
        }
        const seasonalCount = sameMonthYears.length;
        const sumOf = (arr, getter) => arr.reduce((acc, item) => acc + getter(item), 0);
        const seasonalDepenses = seasonalCount ? sumOf(sameMonthYears, item => item.adjustedDepenses) / seasonalCount : 0;
        const seasonalEpargnes = seasonalCount ? sumOf(sameMonthYears, item => item.adjustedEpargnes) / seasonalCount : 0;
        const seasonalNet = seasonalEpargnes - seasonalDepenses;

        const forecastDepenses = seasonalCount ? seasonalDepenses : avgDepenses;
        const forecastEpargnes = seasonalCount ? seasonalEpargnes : avgEpargnes;
        const forecastNet = seasonalCount ? seasonalNet : avgNet;
        const projectedTotal = currentTotal + forecastNet;

        const seasonalRows = sameMonthYears.map(item => `
            <tr>
                <td>${item.label}</td>
                <td class="amount depense">${item.depenses > 0 ? this.formatMoney(item.depenses) : '\u2014'}</td>
                <td class="amount depense">${item.adjustedDepenses > 0 ? this.formatMoney(item.adjustedDepenses) : '\u2014'}</td>
                <td class="amount epargne">${item.epargnes > 0 ? this.formatMoney(item.epargnes) : '\u2014'}</td>
            </tr>
        `).join('');

        const historyRows = historyMonths.map(key => {
            const totals = this.computeMonthTotals(byMonth[key], filterAccount);
            return `
                <tr>
                    <td>${this.getMonthLabel(key)}</td>
                    <td class="amount depense">${totals.depenses > 0 ? this.formatMoney(totals.depenses) : '\u2014'}</td>
                    <td class="amount epargne">${totals.epargnes > 0 ? this.formatMoney(totals.epargnes) : '\u2014'}</td>
                    <td class="amount ${totals.net < 0 ? 'depense' : 'epargne'}">${this.formatMoney(totals.net)}</td>
                </tr>
            `;
        }).join('');

        container.innerHTML = `
            <div class="stats-section-title">
                <i class="fas fa-calendar"></i>
                ${this.getMonthLabel(this.currentStatsMonth)}
            </div>
            <div class="recap-summary">
                <div class="recap-card depense">
                    <i class="fas fa-arrow-down"></i>
                    <div class="recap-info">
                        <span class="recap-value">${this.formatMoney(selectedTotals.depenses)}</span>
                        <span class="recap-label">D\u00e9penses du mois</span>
                    </div>
                </div>
                <div class="recap-card epargne">
                    <i class="fas fa-arrow-up"></i>
                    <div class="recap-info">
                        <span class="recap-value">${this.formatMoney(selectedTotals.epargnes)}</span>
                        <span class="recap-label">\u00c9pargnes du mois</span>
                    </div>
                </div>
                <div class="recap-card net">
                    <i class="fas fa-scale-balanced"></i>
                    <div class="recap-info">
                        <span class="recap-value">${this.formatMoney(selectedTotals.net)}</span>
                        <span class="recap-label">B\u00e9n\u00e9fice net du mois</span>
                    </div>
                </div>
            </div>

            <div class="stats-section-title">
                <i class="fas fa-calculator"></i>
                Moyennes depuis le d\u00e9but
                <span class="stats-sub">(${monthsCount} mois avec op\u00e9rations)</span>
            </div>
            <div class="recap-summary">
                <div class="recap-card depense">
                    <i class="fas fa-arrow-down"></i>
                    <div class="recap-info">
                        <span class="recap-value">${this.formatMoney(avgDepenses)}</span>
                        <span class="recap-label">D\u00e9penses moyennes / mois</span>
                    </div>
                </div>
                <div class="recap-card epargne">
                    <i class="fas fa-arrow-up"></i>
                    <div class="recap-info">
                        <span class="recap-value">${this.formatMoney(avgEpargnes)}</span>
                        <span class="recap-label">\u00c9pargnes moyennes / mois</span>
                    </div>
                </div>
                <div class="recap-card net">
                    <i class="fas fa-scale-balanced"></i>
                    <div class="recap-info">
                        <span class="recap-value">${this.formatMoney(avgNet)}</span>
                        <span class="recap-label">B\u00e9n\u00e9fice net moyen / mois</span>
                    </div>
                </div>
            </div>

            <div class="stats-section-title">
                <i class="fas fa-arrow-trend-up"></i>
                Pr\u00e9vision ${nextMonthLabel}
                <span class="stats-sub">${seasonalCount
                    ? `bas\u00e9e sur ${this.monthNames[Number(nextMonthNum) - 1].toLowerCase()} ${sameMonthYears.map(item => item.key.slice(0, 4)).join(', ')} + inflation`
                    : 'pas d\u2019historique pour ce mois les ann\u00e9es pr\u00e9c\u00e9dentes \u2014 moyenne depuis le d\u00e9but'}</span>
                <span class="stats-inflation">
                    <label for="accountInflationRate">Inflation (%/an) :</label>
                    <input type="number" id="accountInflationRate" step="0.1" min="0" max="20" value="${this.inflationRate}" onchange="app.updateInflationRate(this.value)">
                </span>
            </div>
            <div class="recap-summary">
                <div class="recap-card depense">
                    <i class="fas fa-arrow-down"></i>
                    <div class="recap-info">
                        <span class="recap-value">${this.formatMoney(forecastDepenses)}</span>
                        <span class="recap-label">D\u00e9penses pr\u00e9vues</span>
                    </div>
                </div>
                <div class="recap-card epargne">
                    <i class="fas fa-arrow-up"></i>
                    <div class="recap-info">
                        <span class="recap-value">${this.formatMoney(forecastEpargnes)}</span>
                        <span class="recap-label">\u00c9pargnes pr\u00e9vues</span>
                    </div>
                </div>
                <div class="recap-card net">
                    <i class="fas fa-scale-balanced"></i>
                    <div class="recap-info">
                        <span class="recap-value">${this.formatMoney(forecastNet)}</span>
                        <span class="recap-label">B\u00e9n\u00e9fice net pr\u00e9vu</span>
                    </div>
                </div>
                <div class="recap-card net stats-forecast">
                    <i class="fas fa-piggy-bank"></i>
                    <div class="recap-info">
                        <span class="recap-value">${this.formatMoney(projectedTotal)}</span>
                        <span class="recap-label">Solde estim\u00e9 fin ${nextMonthLabel}</span>
                    </div>
                </div>
            </div>
            ${seasonalCount ? `
            <div class="recap-table-wrap">
                <table class="recap-table">
                    <thead>
                        <tr>
                            <th>${this.getMonthLabel(nextMonthKey)}</th>
                            <th>D\u00e9penses r\u00e9elles</th>
                            <th>D\u00e9penses ajust\u00e9es (${this.inflationRate}\u00a0%/an)</th>
                            <th>\u00c9pargnes (non ajust\u00e9es)</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${seasonalRows}
                    </tbody>
                </table>
            </div>` : ''}

            <div class="stats-section-title">
                <i class="fas fa-table-list"></i>
                Historique mois par mois
            </div>
            <div class="recap-table-wrap">
                <table class="recap-table">
                    <thead>
                        <tr>
                            <th>Mois</th>
                            <th>D\u00e9penses</th>
                            <th>\u00c9pargnes</th>
                            <th>B\u00e9n\u00e9fice net</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${historyRows}
                    </tbody>
                    <tfoot>
                        <tr>
                            <td>Total depuis le d\u00e9but</td>
                            <td class="amount depense">${this.formatMoney(historyTotals.depenses)}</td>
                            <td class="amount epargne">${this.formatMoney(historyTotals.epargnes)}</td>
                            <td class="amount">${this.formatMoney(historyTotals.net)}</td>
                        </tr>
                    </tfoot>
                </table>
            </div>
        `;
    }

    // ===== Food Stock Management =====
    openFoodForm(food = null, index = null, defaultStorage = '') {
        const overlay = document.getElementById('foodFormOverlay');
        
        if (food) {
            // Edit mode
            this.currentEditIndex = index;
            this.currentEditType = 'food';
            document.getElementById('foodFormTitle').textContent = 'Modifier l\u2019aliment';
            document.getElementById('foodName').value = food.name || '';
            document.getElementById('foodType').value = food.type || '';
            document.getElementById('foodStorage').value = food.storage || '';
            document.getElementById('foodQuantity').value = food.quantity ?? '';
            document.getElementById('foodUnit').value = food.unit || '';
            document.getElementById('foodExpiry').value = food.expiryDate || '';
        } else {
            // Add mode
            this.currentEditIndex = null;
            this.currentEditType = null;
            document.getElementById('foodFormTitle').textContent = 'Ajouter un aliment';
            document.getElementById('foodName').value = '';
            document.getElementById('foodType').value = '';
            document.getElementById('foodStorage').value = defaultStorage;
            document.getElementById('foodQuantity').value = '';
            document.getElementById('foodUnit').value = '';
            document.getElementById('foodExpiry').value = '';
        }
        
        overlay.classList.add('active');
    }
    
    saveFood() {
        const name = document.getElementById('foodName').value.trim();
        const type = document.getElementById('foodType').value;
        const storage = document.getElementById('foodStorage').value;
        const quantity = document.getElementById('foodQuantity').value;
        const unit = document.getElementById('foodUnit').value.trim();
        const expiryDate = document.getElementById('foodExpiry').value;
        
        if (!name) {
            alert('Veuillez entrer le nom de l\u2019aliment');
            return;
        }
        if (!type) {
            alert('Veuillez s\u00e9lectionner un type');
            return;
        }
        if (!storage) {
            alert('Veuillez s\u00e9lectionner un lieu de rangement');
            return;
        }
        if (quantity === '' || Number(quantity) < 0) {
            alert('Veuillez entrer une quantit\u00e9 valide');
            return;
        }
        
        const food = { name, type, storage, quantity: Number(quantity), unit, expiryDate };
        
        if (this.currentEditIndex !== null && this.currentEditType === 'food') {
            this.foods[this.currentEditIndex] = food;
        } else {
            this.foods.push(food);
        }
        
        this.saveData();
        this.closeAllForms();
        this.renderStock();
        this.renderShoppingList();
    }
    
    editFood(index) {
        this.openFoodForm(this.foods[index], index);
    }
    
    deleteFood(index) {
        if (confirm('\u00cates-vous s\u00fbr de vouloir supprimer cet aliment ?')) {
            this.foods.splice(index, 1);
            this.saveData();
            this.renderStock();
            this.renderShoppingList();
        }
    }
    
    getExpiryInfo(food) {
        if (!food.expiryDate) {
            return { status: 'none', label: 'Pas de date', daysLeft: null };
        }
        
        const [year, month, day] = food.expiryDate.split('-').map(Number);
        const expiry = new Date(year, month - 1, day);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const daysLeft = Math.round((expiry - today) / (1000 * 60 * 60 * 24));
        
        if (daysLeft < 0) {
            return { status: 'expired', label: `P\u00e9rim\u00e9 depuis ${Math.abs(daysLeft)} j`, daysLeft };
        }
        if (daysLeft <= 7) {
            const label = daysLeft === 0 ? 'A manger aujourd\u2019hui' : `${daysLeft} j restants`;
            return { status: 'soon', label, daysLeft };
        }
        return { status: 'ok', label: this.formatDate(food.expiryDate), daysLeft };
    }
    
    getFilteredFoods() {
        const { search, type, storage, expiry } = this.stockFilters;
        
        return this.foods.map((food, index) => ({ food, index })).filter(({ food }) => {
            if (search && !food.name.toLowerCase().includes(search)) return false;
            if (type && food.type !== type) return false;
            if (storage && food.storage !== storage) return false;
            if (expiry !== 'all') {
                const info = this.getExpiryInfo(food);
                if (info.status !== expiry) return false;
            }
            return true;
        });
    }
    
    renderStock() {
        const container = document.getElementById('foodGroups');
        const summary = document.getElementById('foodSummary');
        if (!container) return;
        
        const filtered = this.getFilteredFoods();
        
        if (this.foods.length === 0) {
            summary.innerHTML = '';
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-boxes-stacked"></i>
                    <p>Aucun aliment dans votre stock.<br>Cliquez sur "Ajouter un aliment" pour commencer.</p>
                </div>
            `;
            return;
        }
        
        const expiredCount = this.foods.filter(f => this.getExpiryInfo(f).status === 'expired').length;
        const soonCount = this.foods.filter(f => this.getExpiryInfo(f).status === 'soon').length;
        const filteredCount = filtered.length;
        
        summary.innerHTML = `
            <span class="food-chip"><i class="fas fa-box"></i> ${this.foods.length} aliment${this.foods.length > 1 ? 's' : ''}</span>
            ${filteredCount !== this.foods.length ? `<span class="food-chip neutral"><i class="fas fa-filter"></i> ${filteredCount} affich\u00e9${filteredCount > 1 ? 's' : ''}</span>` : ''}
            ${soonCount > 0 ? `<span class="food-chip warning"><i class="fas fa-clock"></i> ${soonCount} \u00e0 consommer vite</span>` : ''}
            ${expiredCount > 0 ? `<span class="food-chip danger"><i class="fas fa-triangle-exclamation"></i> ${expiredCount} p\u00e9rim\u00e9${expiredCount > 1 ? 's' : ''}</span>` : ''}
        `;
        
        if (filtered.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-filter"></i>
                    <p>Aucun aliment ne correspond aux filtres s\u00e9lectionn\u00e9s.</p>
                </div>
            `;
            return;
        }
        
        container.innerHTML = this.storageLocations.map(location => {
            const items = filtered.filter(({ food }) => food.storage === location);
            if (items.length === 0) return '';
            
            const groupClass = location === 'R\u00e9frig\u00e9rateur' ? 'fridge' : location === 'Cong\u00e9lateur' ? 'freezer' : 'cupboard';
            
            return `
                <div class="food-group ${groupClass}">
                    <div class="food-group-header">
                        <i class="fas ${this.storageIcons[location]}"></i>
                        <span>${location}</span>
                        <span class="food-group-count">${items.length}</span>
                        <button class="food-group-add" onclick="app.openFoodForm(null, null, '${location}')" title="Ajouter un aliment dans ${location}">
                            <i class="fas fa-plus"></i> Ajouter
                        </button>
                    </div>
                    <div class="food-group-body">
                        ${items.map(({ food, index }) => this.renderFoodCard(food, index)).join('')}
                    </div>
                </div>
            `;
        }).join('');
    }
    
    adjustQuantity(index, delta) {
        const food = this.foods[index];
        if (!food) return;
        
        const newQty = Math.round((Number(food.quantity) + delta) * 100) / 100;
        
        if (newQty < 0) return;
        
        if (newQty === 0) {
            if (confirm(`La quantit\u00e9 de "${food.name}" est \u00e0 0. Supprimer l'aliment du stock ?`)) {
                this.foods.splice(index, 1);
                this.saveData();
                this.renderStock();
                this.renderShoppingList();
            }
            return;
        }
        
        food.quantity = newQty;
        this.saveData();
        this.renderStock();
        this.renderShoppingList();
    }
    
    renderFoodCard(food, index) {
        const expiry = this.getExpiryInfo(food);
        const quantity = `${food.quantity}${food.unit ? ' ' + food.unit : ''}`;
        
        return `
            <div class="food-card priority-${expiry.status}">
                <div class="food-header">
                    <span class="food-name">${food.name}</span>
                    <span class="food-type-tag">${food.type}</span>
                </div>
                <div class="food-info">
                    <div class="info-item">
                        <span class="stepper-label">
                            <i class="fas fa-scale-balanced"></i>
                            <strong>Quantit\u00e9 :</strong>
                        </span>
                        <span class="quantity-stepper">
                            <button class="qty-btn" onclick="app.adjustQuantity(${index}, -1)" title="Diminuer la quantit\u00e9">&minus;</button>
                            <span class="qty-value">${quantity}</span>
                            <button class="qty-btn" onclick="app.adjustQuantity(${index}, 1)" title="Augmenter la quantit\u00e9">+</button>
                        </span>
                    </div>
                    <div class="info-item">
                        <i class="fas fa-calendar-day"></i>
                        ${food.expiryDate ? `<span><strong>P\u00e9remption :</strong> ${this.formatDate(food.expiryDate)}</span>` : '<span><strong>P\u00e9remption :</strong> non renseign\u00e9e</span>'}
                    </div>
                </div>
                <div class="card-actions">
                    <span class="expiry-badge expiry-${expiry.status}">${expiry.label}</span>
                    <span class="action-buttons">
                        <button class="btn-edit" onclick="app.editFood(${index})">
                            <i class="fas fa-pen"></i>
                        </button>
                        <button class="btn-delete" onclick="app.deleteFood(${index})">
                            <i class="fas fa-trash"></i>
                        </button>
                    </span>
                </div>
            </div>
        `;
    }
    
    formatDate(isoDate) {
        const [year, month, day] = isoDate.split('-').map(Number);
        return `${String(day).padStart(2, '0')}/${String(month).padStart(2, '0')}/${year}`;
    }
    
    exportStockToCsv() {
        if (this.foods.length === 0) {
            alert('Votre stock est vide, rien \u00e0 exporter.');
            return;
        }
        
        const filtered = this.getFilteredFoods();
        const header = ['Aliment', 'Type', 'Lieu de rangement', 'Quantit\u00e9', 'Mesure', 'Date de p\u00e9remption'];
        const escapeCell = (value) => {
            const str = String(value ?? '');
            return /[";\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
        };
        const rows = filtered.map(({ food }) => {
            const expiry = food.expiryDate ? this.formatDate(food.expiryDate) : '';
            return [food.name, food.type, food.storage, food.quantity, food.unit, expiry].map(escapeCell).join(';');
        });
        const csv = '\ufeff' + [header.join(';'), ...rows].join('\r\n');
        
        const date = new Date();
        const fileName = `stock-aliments-${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}.csv`;
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(link.href);
    }
    
    pdfTextHex(value) {
        const special = {
            '€': 128, '‘': 145, '’': 146, '“': 147, '”': 148,
            '•': 149, '–': 150, '—': 151, '…': 133, 'œ': 156, 'Œ': 140
        };
        let hex = '';
        const text = String(value ?? '').replace(/[\r\n\t]+/g, ' ');
        for (const char of text) {
            const code = char.codePointAt(0);
            let byte = special[char];
            if (byte === undefined && ((code >= 32 && code <= 126) || (code >= 160 && code <= 255))) {
                byte = code;
            }
            if (byte === undefined) byte = 63;
            hex += byte.toString(16).padStart(2, '0').toUpperCase();
        }
        return `<${hex}>`;
    }

    pdfWrapText(value, maxChars) {
        const words = String(value ?? '').split(/\s+/).filter(Boolean);
        const lines = [];
        let current = '';
        words.forEach(word => {
            if (word.length > maxChars) {
                if (current) {
                    lines.push(current);
                    current = '';
                }
                for (let index = 0; index < word.length; index += maxChars) {
                    const part = word.slice(index, index + maxChars);
                    if (part.length === maxChars) lines.push(part);
                    else current = part;
                }
                return;
            }
            const candidate = current ? `${current} ${word}` : word;
            if (candidate.length > maxChars && current) {
                lines.push(current);
                current = word;
            } else {
                current = candidate;
            }
        });
        if (current) lines.push(current);
        return lines.length > 0 ? lines : [''];
    }

    createPdfBlob(pages) {
        const objects = [];
        const pageIds = pages.map((page, index) => 5 + index * 2);
        objects[1] = '<< /Type /Catalog /Pages 2 0 R >>';
        objects[2] = `<< /Type /Pages /Kids [${pageIds.map(id => `${id} 0 R`).join(' ')}] /Count ${pages.length} >>`;
        objects[3] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>';
        objects[4] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>';
        pages.forEach((content, index) => {
            const pageId = pageIds[index];
            const contentId = pageId + 1;
            const stream = `${content}\n`;
            objects[pageId] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentId} 0 R >>`;
            objects[contentId] = `<< /Length ${stream.length} >>\nstream\n${stream}endstream`;
        });

        let pdf = '%PDF-1.4\n';
        const offsets = [0];
        for (let index = 1; index < objects.length; index++) {
            offsets[index] = pdf.length;
            pdf += `${index} 0 obj\n${objects[index]}\nendobj\n`;
        }
        const xrefOffset = pdf.length;
        pdf += `xref\n0 ${objects.length}\n0000000000 65535 f \n`;
        for (let index = 1; index < objects.length; index++) {
            pdf += `${String(offsets[index]).padStart(10, '0')} 00000 n \n`;
        }
        pdf += `trailer\n<< /Size ${objects.length} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;
        return new Blob([pdf], { type: 'application/pdf' });
    }

    createTasksWeeklyPdf() {
        const pages = [];
        let operations = [];
        let y = 800;
        const primary = '0.424 0.388 1.000';
        const dark = '0.173 0.243 0.314';
        const orange = '0.902 0.494 0.133';
        const green = '0.153 0.682 0.376';
        const palette = [
            [0.161, 0.502, 0.725],
            [0.608, 0.349, 0.714],
            [0.153, 0.682, 0.376],
            [0.902, 0.494, 0.133],
            [0.906, 0.298, 0.235],
            [0.204, 0.286, 0.369]
        ];
        const formatColor = values => values.map(value => value.toFixed(3)).join(' ');
        const startNewPage = () => {
            if (operations.length > 0) pages.push(operations.join('\n'));
            operations = [];
            y = 800;
        };
        const ensureSpace = (needed = 18) => {
            if (y - needed < 42) startNewPage();
        };
        const drawText = (text, font, size, color, x, lineY) => {
            operations.push(`${color} rg`);
            operations.push(`BT /${font} ${size} Tf 1 0 0 1 ${x} ${lineY.toFixed(2)} Tm ${this.pdfTextHex(text)} Tj ET`);
        };
        const addLine = (text, font = 'F1', size = 10, color = dark, x = 42) => {
            ensureSpace(size + 6);
            drawText(text, font, size, color, x, y);
            y -= size + 5;
        };
        const addSectionTitle = (text, color) => {
            ensureSpace(24);
            operations.push(`${color} rg 42 ${(y - 3).toFixed(2)} 4 20 re f`);
            addLine(text, 'F2', 14, color, 52);
            y -= 4;
        };
        const addColumnHeader = color => {
            ensureSpace(20);
            const backgroundY = y - 3;
            operations.push(`0.940 0.940 0.940 rg 42 ${backgroundY.toFixed(2)} 511 18 re f`);
            operations.push(`${color} rg 42 ${backgroundY.toFixed(2)} 4 18 re f`);
            drawText('Tâche', 'F2', 9, dark, 52, y);
            drawText('Durée', 'F2', 9, dark, 365, y);
            drawText('Statut', 'F2', 9, dark, 455, y);
            y -= 20;
        };
        const addTaskRow = (task, color, background) => {
            const lines = this.pdfWrapText(task.title || 'Tâche', 52);
            lines.forEach((line, index) => {
                ensureSpace(15);
                const backgroundY = y - 3;
                operations.push(`${background} rg 42 ${backgroundY.toFixed(2)} 511 15 re f`);
                operations.push(`${color} rg 42 ${backgroundY.toFixed(2)} 4 15 re f`);
                drawText(line, 'F1', 9, dark, 52, y);
                if (index === 0) {
                    drawText(`${parseInt(task.duration, 10) || 0} min`, 'F1', 9, dark, 365, y);
                    drawText(task.done ? 'Faite' : 'À faire', 'F2', 9, task.done ? green : orange, 455, y);
                }
                y -= 15;
            });
            y -= 3;
        };

        operations.push(`${primary} rg 42 812 511 4 re f`);
        addLine('Planning des tâches de la semaine', 'F2', 18, primary);
        addLine(`Généré le ${new Date().toLocaleDateString('fr-FR')}`, 'F1', 9);
        y -= 10;

        const days = [...this.distribution.days].sort((a, b) => a.dayIndex - b.dayIndex);
        days.forEach(day => {
            addSectionTitle(day.dayName, primary);
            const entries = Array.isArray(day.entries) ? day.entries : [];
            if (entries.length === 0) {
                addLine('Aucune répartition pour ce jour.', 'F1', 9, dark, 52);
            }
            entries.forEach((entry, memberIndex) => {
                const rgb = palette[memberIndex % palette.length];
                const color = formatColor(rgb);
                const background = formatColor(rgb.map(value => value * 0.08 + 0.92));
                const assigned = Array.isArray(entry.assigned) ? entry.assigned : [];
                addLine(entry.member.name, 'F2', 11, color, 52);
                addColumnHeader(color);
                if (assigned.length === 0) {
                    addLine('Aucune tâche', 'F1', 9, dark, 52);
                } else {
                    assigned.forEach(task => addTaskRow(task, color, background));
                }
            });
            if (Array.isArray(day.unassigned) && day.unassigned.length > 0) {
                addLine('Non attribuées :', 'F2', 10, orange, 52);
                day.unassigned.forEach(item => {
                    const task = item.task || item;
                    addLine(`• ${task.title} (${parseInt(task.duration, 10) || 0} min)`, 'F1', 9, dark, 52);
                });
            }
            y -= 8;
        });
        if (operations.length > 0) pages.push(operations.join('\n'));

        return {
            blob: this.createPdfBlob(pages),
            fileName: 'planning-taches-semaine.pdf',
            title: 'Planning des tâches de la semaine'
        };
    }

    setTasksPdfStatus(message = '', type = '') {
        const element = document.getElementById('tasksPdfStatus');
        if (!element) return;
        element.textContent = message;
        element.classList.toggle('error', type === 'error');
        element.classList.toggle('success', type === 'success');
    }

    downloadTasksPdf(blob, fileName) {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    async exportTasksWeeklyPdf() {
        if (!this.isValidDistribution(this.distribution)) {
            alert('Générez d’abord la répartition des tâches avant de l’exporter.');
            return;
        }
        const { blob, fileName, title } = this.createTasksWeeklyPdf();
        const fallbackDownload = () => {
            this.downloadTasksPdf(blob, fileName);
            this.setTasksPdfStatus('PDF téléchargé. Joignez-le à votre message WhatsApp.', 'success');
        };
        if (typeof File === 'undefined' || typeof navigator === 'undefined' || !navigator.share) {
            fallbackDownload();
            return;
        }
        const file = new File([blob], fileName, { type: 'application/pdf' });
        let canShareFiles = false;
        try {
            canShareFiles = navigator.canShare ? navigator.canShare({ files: [file] }) : true;
        } catch (error) {
            canShareFiles = false;
        }
        if (!canShareFiles) {
            fallbackDownload();
            return;
        }
        try {
            await navigator.share({
                title,
                text: 'Planning des tâches de la semaine',
                files: [file]
            });
            this.setTasksPdfStatus('Partage ouvert. Choisissez WhatsApp ou votre application de chat.', 'success');
        } catch (error) {
            if (error.name === 'AbortError') return;
            this.downloadTasksPdf(blob, fileName);
            this.setTasksPdfStatus('Partage impossible : le PDF a été téléchargé.', 'error');
        }
    }

    printPlanning() {
        if (!this.isValidDistribution(this.distribution)) {
            alert("Générez d'abord la répartition avant d'imprimer le planning");
            return;
        }

        const printArea = document.getElementById('printArea');
        if (!printArea) return;

        const dayCards = this.distribution.days.map(day => {
            const membersHtml = day.entries.map(entry => {
                const isKid = (entry.member.age || 0) < 18;
                const status = this.getDayStatus(entry.member, day.dayIndex);
                const tasksHtml = entry.assigned.length > 0
                    ? `<ul class="print-tasks">
                        ${entry.assigned.map(task => `
                            <li>
                                <span class="print-checkbox"></span>
                                <span class="print-emoji">${this.getTaskEmoji(task.title)}</span>
                                <span class="print-task-title">${this.escapeHtml(task.title)}</span>
                                <span class="print-duration">${task.duration} min</span>
                            </li>
                        `).join('')}
                    </ul>
                    ${isKid ? '<p class="print-kid-message">À toi de jouer ! Coche chaque tâche quand c\'est fait 🌟</p>' : ''}`
                    : '<p class="print-none">Pas de tâche aujourd\'hui 😴</p>';
                return `
                    <div class="print-member ${isKid ? 'print-kid' : ''}">
                        <h4>${isKid ? '⭐ ' : ''}${this.escapeHtml(entry.member.name)} <small>(${status})</small></h4>
                        ${tasksHtml}
                    </div>
                `;
            }).join('');
            const unassignedHtml = day.unassigned.length > 0
                ? `<p class="print-unassigned">⚠️ Non planifiées : ${day.unassigned.map(u => this.escapeHtml((u.task || u).title)).join(', ')}</p>`
                : '';
            return `
                <div class="print-day">
                    <h3>${day.dayName}</h3>
                    ${membersHtml}
                    ${unassignedHtml}
                </div>
            `;
        }).join('');

        printArea.innerHTML = `
            <div class="print-header">
                <h1>🏠 Planning des tâches de la semaine</h1>
                <p>Généré le ${new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>
            </div>
            <div class="print-grid">${dayCards}</div>
        `;

        window.print();
    }

    getTaskEmoji(title) {
        const rules = [
            [/vaisselle|vaissel|plat|débarass|essuy/i, '🍽️'],
            [/poubell|déchet|tri/i, '🗑️'],
            [/aspirateur|balai|ménage|poussière|serpill/i, '🧹'],
            [/linge|lessive|sécho|repass|étend/i, '👕'],
            [/course|achats|magasin/i, '🛒'],
            [/cuisin|repas|dîner|diner|déjeuner|pain|gâteau/i, '👩‍🍳'],
            [/plante|arrosag|jardin|tonte|pelouse|fleur/i, '🌿'],
            [/lit|chambre|ranger|range|dressing/i, '🛏️'],
            [/table/i, '🍴'],
            [/devoir|lecture|école|cartable|sac/i, '📚'],
            [/animal|chien|chat|litière|promen/i, '🐾'],
            [/poubel|bage|sac poubelle/i, '🗑️'],
        ];
        for (const [pattern, emoji] of rules) {
            if (pattern.test(title)) return emoji;
        }
        return '🧽';
    }

    toggleTaskDone(dayIndex, memberIndex, taskIndex) {
        const day = this.distribution && this.distribution.days ? this.distribution.days[dayIndex] : null;
        const entry = day && day.entries ? day.entries[memberIndex] : null;
        const task = entry && entry.assigned ? entry.assigned[taskIndex] : null;
        if (!task) return;

        task.done = !task.done;
        this.saveData();
        this.renderDistribution();
    }

    // ===== Rituels (Admin) =====
    getRitualTasks(kind, person) {
        const list = (this.rituals[kind] || {})[person];
        return Array.isArray(list) ? list : [];
    }

    updateAccompagnantSelect(personSelectId, accompagnantSelectId, selected = '') {
        const personSelect = document.getElementById(personSelectId);
        const group = document.getElementById(`${accompagnantSelectId}Group`);
        const select = document.getElementById(accompagnantSelectId);
        if (!personSelect || !group || !select) return;
        const person = this.members.find(m => m.name === personSelect.value);
        if (!person || this.isAdult(person)) {
            group.style.display = 'none';
            select.value = '';
            return;
        }
        const adults = this.members.filter(m => this.isAdult(m) && m.name !== person.name);
        select.innerHTML = '<option value="">Aucun accompagnant</option>' +
            adults.map(m => `<option value="${this.escapeHtml(m.name)}">${this.escapeHtml(m.name)}</option>`).join('');
        select.value = selected || '';
        group.style.display = '';
    }

    updateRitualAccompagnant() {
        this.updateAccompagnantSelect('ritualPerson', 'ritualAccompagnant');
    }

    updateLeisureAccompagnant() {
        this.updateAccompagnantSelect('leisurePerson', 'leisureAccompagnant');
    }

    openRitualForm(kind = 'morning', person = null, taskIndex = null) {
        const overlay = document.getElementById('ritualFormOverlay');
        const personSelect = document.getElementById('ritualPerson');
        personSelect.innerHTML = '<option value="">S\u00e9lectionnez une personne</option>' +
            this.members.map(member => `<option value="${this.escapeHtml(member.name)}">${this.escapeHtml(member.name)}</option>`).join('');

        if (taskIndex !== null && person) {
            const task = this.getRitualTasks(kind, person)[taskIndex];
            if (!task) return;
            this.editingRitual = { kind, person, taskIndex };
            document.getElementById('ritualFormTitle').textContent = 'Modifier la t\u00e2che du rituel';
            document.getElementById('ritualPerson').value = person;
            document.getElementById('ritualKind').value = kind;
            document.getElementById('ritualTaskName').value = task.name || '';
            document.getElementById('ritualTaskDuration').value = task.duration || 10;
            this.updateAccompagnantSelect('ritualPerson', 'ritualAccompagnant', task.accompagnant || '');
        } else {
            this.editingRitual = null;
            document.getElementById('ritualFormTitle').textContent = 'Ajouter une t\u00e2che de rituel';
            document.getElementById('ritualPerson').value = person || '';
            document.getElementById('ritualKind').value = kind;
            document.getElementById('ritualTaskName').value = '';
            document.getElementById('ritualTaskDuration').value = 10;
            this.updateAccompagnantSelect('ritualPerson', 'ritualAccompagnant', '');
        }

        overlay.classList.add('active');
    }

    saveRitual() {
        const person = document.getElementById('ritualPerson').value;
        const kind = document.getElementById('ritualKind').value;
        const name = document.getElementById('ritualTaskName').value.trim();
        const duration = parseInt(document.getElementById('ritualTaskDuration').value, 10);

        if (!person) {
            alert('Veuillez s\u00e9lectionner une personne');
            return;
        }
        if (!name) {
            alert('Veuillez entrer le nom de la t\u00e2che');
            return;
        }
        if (!duration || duration <= 0) {
            alert('Veuillez entrer une dur\u00e9e valide en minutes');
            return;
        }

        if (!this.rituals[kind]) {
            this.rituals[kind] = {};
        }
        if (!Array.isArray(this.rituals[kind][person])) {
            this.rituals[kind][person] = [];
        }

        const task = { name, duration };
        const accompagnantSelect = document.getElementById('ritualAccompagnant');
        const accompagnant = accompagnantSelect ? accompagnantSelect.value : '';
        const personMember = this.members.find(m => m.name === person);
        if (personMember && !this.isAdult(personMember) && accompagnant && accompagnant !== person) {
            task.accompagnant = accompagnant;
        }
        if (this.editingRitual) {
            const previous = this.editingRitual;
            if (previous.kind === kind && previous.person === person) {
                this.rituals[kind][person][previous.taskIndex] = task;
            } else {
                this.rituals[previous.kind][previous.person].splice(previous.taskIndex, 1);
                this.rituals[kind][person].push(task);
            }
        } else {
            this.rituals[kind][person].push(task);
        }

        this.editingRitual = null;
        this.saveData();
        this.closeAllForms();
        this.renderRituals();
    }

    deleteRitual(kind, person, taskIndex) {
        if (!confirm('\u00cates-vous s\u00fbr de vouloir supprimer cette t\u00e2che du rituel ?')) return;
        const list = this.getRitualTasks(kind, person);
        list.splice(taskIndex, 1);
        this.saveData();
        this.renderRituals();
    }

    renderRituals() {
        const container = document.getElementById('ritualsList');
        if (!container) return;

        if (this.members.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-sun"></i>
                    <p>Ajoutez d'abord des membres pour d\u00e9finir leurs rituels</p>
                </div>
            `;
            return;
        }

        const renderKind = (kind, icon) => {
            const cards = this.members.map(member => {
                const tasks = this.getRitualTasks(kind, member.name);
                const total = tasks.reduce((sum, task) => sum + (parseInt(task.duration, 10) || 0), 0);
                const taskRows = tasks.length === 0
                    ? '<p class="ritual-empty">Aucune t\u00e2che d\u00e9finie</p>'
                    : tasks.map((task, taskIndex) => `
                        <div class="ritual-task-row">
                            <span class="ritual-task-name">${this.escapeHtml(task.name)}</span>
                            <span class="ritual-task-duration">${task.duration} min</span>
                            ${task.accompagnant ? `<span class="leisure-badge leisure-accompagnant"><i class="fas fa-user"></i> Accompagn\u00e9 par ${this.escapeHtml(task.accompagnant)}</span>` : ''}
                            <span class="card-actions">
                                <button class="btn-edit" onclick="app.openRitualForm('${kind}', '${this.escapeHtml(member.name).replace(/'/g, "\\'")}', ${taskIndex})">
                                    <i class="fas fa-edit"></i>
                                </button>
                                <button class="btn-delete" onclick="app.deleteRitual('${kind}', '${this.escapeHtml(member.name).replace(/'/g, "\\'")}', ${taskIndex})">
                                    <i class="fas fa-trash"></i>
                                </button>
                            </span>
                        </div>
                    `).join('');
                return `
                    <div class="ritual-person-card">
                        <div class="ritual-person-header">
                            <span class="member-name">${this.escapeHtml(member.name)}</span>
                            <span class="ritual-total">${tasks.length} t\u00e2che(s) \u00b7 ${total} min</span>
                        </div>
                        <div class="ritual-tasks">${taskRows}</div>
                        <button class="btn-secondary" onclick="app.openRitualForm('${kind}', '${this.escapeHtml(member.name).replace(/'/g, "\\'")}')">
                            <i class="fas fa-plus"></i> Ajouter une t\u00e2che
                        </button>
                    </div>
                `;
            }).join('');

            return `
                <div class="ritual-section">
                    <h4><i class="fas ${icon}"></i> ${this.ritualKindLabels[kind]}</h4>
                    <div class="ritual-cards">${cards}</div>
                </div>
            `;
        };

        container.innerHTML = renderKind('morning', 'fa-sun') + renderKind('evening', 'fa-moon');
    }

    // ===== Loisirs (Admin) =====
    getPersonLeisures(person) {
        return this.leisures.filter(leisure => leisure.person === person);
    }

    leisureMatchesDay(leisure, dayIndex) {
        return leisure.day === undefined || leisure.day === null || leisure.day === -1 || leisure.day === dayIndex;
    }

    normalizeLeisureName(name) {
        return (name || '').trim().toLowerCase();
    }

    leisureBlockLabel(leisure) {
        const prefix = leisure.type === 'obligation' ? 'Obligation' : 'Loisir';
        return `${prefix} : ${leisure.name}`;
    }

    getSharedLeisureGroups(dayIndex) {
        const groups = {};
        this.leisures.forEach(leisure => {
            if (leisure.mode === 'fixed') return;
            if (!this.leisureMatchesDay(leisure, dayIndex)) return;
            const key = this.normalizeLeisureName(leisure.name);
            if (!key) return;
            (groups[key] = groups[key] || []).push(leisure);
        });
        return Object.values(groups).filter(group => new Set(group.map(l => l.person)).size >= 2);
    }

    getSharedLeisureSlots(dayIndex) {
        const slots = {};
        this.getSharedLeisureGroups(dayIndex).forEach(group => {
            const duration = Math.max(...group.map(l => parseInt(l.duration, 10) || 0));
            if (duration <= 0) return;
            const travels = group.map(l => parseInt(l.travel, 10) || 0);
            const availability = group.map(leisure => {
                const memberIndex = this.members.findIndex(m => m.name === leisure.person);
                const member = this.members[memberIndex];
                if (!member) return [];
                if (leisure.ecran && this.isSchoolStatus(this.getDayStatusFor(member, dayIndex))) return [];
                const blocks = this.buildDayBlocks(member, memberIndex, dayIndex, { skipRandomLeisures: true, skipAccompagnements: true });
                const busy = blocks.filter(b => b.type !== 'libre');
                let gaps = this.computeFreeGaps(busy, this.getBedtime(member), this.getWakeTime(member));
                const middayWindow = this.getSurSiteMiddayWindow(member, dayIndex);
                if (!this.leisureAllowedMidday(leisure)) {
                    const window = leisure.type === 'obligation' ? { start: 720, end: 840 } : middayWindow;
                    if (window) {
                        gaps = gaps.filter(gap => gap.end <= window.start || gap.start >= window.end);
                    }
                }
                return gaps;
            });
            if (availability.some(list => list === null)) return;
            const validStarts = [];
            for (let start = 300; start + duration <= 1380; start += 5) {
                const ok = group.every((leisure, i) => availability[i].some(gap =>
                    start - travels[i] >= gap.start && start + duration + travels[i] <= gap.end
                ));
                if (ok) validStarts.push(start);
            }
            if (validStarts.length > 0) {
                const chosen = validStarts[this.getAgendaSeed() % validStarts.length];
                slots[this.normalizeLeisureName(group[0].name)] = {
                    start: chosen,
                    end: chosen + duration,
                    people: group.map(l => l.person)
                };
            }
        });
        return slots;
    }

    openLeisureForm(leisureIndex = null) {
        const overlay = document.getElementById('leisureFormOverlay');
        const personSelect = document.getElementById('leisurePerson');
        personSelect.innerHTML = '<option value="">S\u00e9lectionnez une personne</option>' +
            this.members.map(member => `<option value="${this.escapeHtml(member.name)}">${this.escapeHtml(member.name)}</option>`).join('');

        if (leisureIndex !== null && this.leisures[leisureIndex]) {
            const leisure = this.leisures[leisureIndex];
            this.editingLeisureIndex = leisureIndex;
            document.getElementById('leisureFormTitle').textContent = 'Modifier une activit\u00e9 de loisir';
            document.getElementById('leisurePerson').value = leisure.person || '';
            document.getElementById('leisureName').value = leisure.name || '';
            document.getElementById('leisureType').value = leisure.type === 'obligation' ? 'obligation' : 'loisir';
            document.getElementById('leisureMode').value = leisure.mode || 'random';
            document.getElementById('leisureDuration').value = leisure.duration || 30;
            document.getElementById('leisureDay').value = (leisure.day === undefined || leisure.day === null) ? -1 : leisure.day;
            document.getElementById('leisureTravel').value = leisure.travel || 0;
            document.getElementById('leisureSurSite').value = leisure.possibleSurSite ? 'oui' : 'non';
            document.getElementById('leisureEcran').value = leisure.ecran ? 'oui' : 'non';
            document.getElementById('leisureStart').value = leisure.start || '';
            document.getElementById('leisureEnd').value = leisure.end || '';
            this.updateAccompagnantSelect('leisurePerson', 'leisureAccompagnant', leisure.accompagnant || '');
        } else {
            this.editingLeisureIndex = null;
            document.getElementById('leisureFormTitle').textContent = 'Ajouter une activit\u00e9 de loisir';
            document.getElementById('leisurePerson').value = '';
            document.getElementById('leisureName').value = '';
            document.getElementById('leisureType').value = 'loisir';
            document.getElementById('leisureMode').value = 'random';
            document.getElementById('leisureDuration').value = 30;
            document.getElementById('leisureDay').value = -1;
            document.getElementById('leisureTravel').value = 0;
            document.getElementById('leisureSurSite').value = 'non';
            document.getElementById('leisureEcran').value = 'non';
            document.getElementById('leisureStart').value = '';
            document.getElementById('leisureEnd').value = '';
            this.updateAccompagnantSelect('leisurePerson', 'leisureAccompagnant', '');
        }

        overlay.classList.add('active');
    }

    saveLeisure() {
        const person = document.getElementById('leisurePerson').value;
        const name = document.getElementById('leisureName').value.trim();
        const type = document.getElementById('leisureType').value === 'obligation' ? 'obligation' : 'loisir';
        const mode = document.getElementById('leisureMode').value;
        const duration = parseInt(document.getElementById('leisureDuration').value, 10);
        const day = parseInt(document.getElementById('leisureDay').value, 10);
        const travel = parseInt(document.getElementById('leisureTravel').value, 10) || 0;
        const possibleSurSite = document.getElementById('leisureSurSite').value === 'oui';
        const ecran = document.getElementById('leisureEcran').value === 'oui';
        const start = document.getElementById('leisureStart').value;
        const end = document.getElementById('leisureEnd').value;

        if (!person) {
            alert('Veuillez s\u00e9lectionner une personne');
            return;
        }
        if (!name) {
            alert('Veuillez entrer le nom de l\u2019activit\u00e9');
            return;
        }
        if (!duration || duration <= 0) {
            alert('Veuillez entrer une dur\u00e9e valide en minutes');
            return;
        }
        if (mode === 'fixed' && (!start || !end)) {
            alert('Veuillez indiquer l\u2019heure de d\u00e9but et de fin de l\u2019activit\u00e9 fixe');
            return;
        }
        if (travel < 0) {
            alert('Le temps de trajet doit \u00eatre positif');
            return;
        }

        const leisure = { person, name, type, mode, duration, day, travel, possibleSurSite, ecran, start, end };
        const accompagnantSelect = document.getElementById('leisureAccompagnant');
        const accompagnant = accompagnantSelect ? accompagnantSelect.value : '';
        const personMember = this.members.find(m => m.name === person);
        if (personMember && !this.isAdult(personMember) && accompagnant && accompagnant !== person) {
            leisure.accompagnant = accompagnant;
        }

        if (this.editingLeisureIndex !== null) {
            this.leisures[this.editingLeisureIndex] = leisure;
        } else {
            this.leisures.push(leisure);
        }

        this.editingLeisureIndex = null;
        this.saveData();
        this.closeAllForms();
        this.renderLeisures();
    }

    deleteLeisure(leisureIndex) {
        if (!confirm('\u00cates-vous s\u00fbr de vouloir supprimer cette activit\u00e9 ?')) return;
        this.leisures.splice(leisureIndex, 1);
        this.saveData();
        this.renderLeisures();
    }

    renderLeisures() {
        const container = document.getElementById('leisuresList');
        if (!container) return;

        if (this.members.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-gamepad"></i>
                    <p>Ajoutez d'abord des membres pour d\u00e9finir leurs loisirs</p>
                </div>
            `;
            return;
        }

        container.innerHTML = this.members.map((member, memberIndex) => {
            const leisures = this.getPersonLeisures(member.name);
            const rows = leisures.length === 0
                ? '<p class="ritual-empty">Aucune activit\u00e9 d\u00e9finie</p>'
                : leisures.map(leisure => {
                    const globalIndex = this.leisures.indexOf(leisure);
                    const dayLabel = (leisure.day === undefined || leisure.day === null || leisure.day === -1)
                        ? 'Tous les jours'
                        : this.daysOfWeek[leisure.day];
                    const dayBadge = `<span class="leisure-badge leisure-day"><i class="fas fa-calendar-day"></i> ${this.escapeHtml(dayLabel)}</span>`;
                    const travelBadge = (leisure.travel || 0) > 0
                        ? `<span class="leisure-badge leisure-travel"><i class="fas fa-car"></i> Trajet ${leisure.travel} min</span>`
                        : '';
                    const accompagnantBadge = leisure.accompagnant
                        ? `<span class="leisure-badge leisure-accompagnant"><i class="fas fa-user"></i> Accompagn\u00e9 par ${this.escapeHtml(leisure.accompagnant)}</span>`
                        : '';
                    const commonWith = this.leisures
                        .filter(other => other !== leisure
                            && other.person !== leisure.person
                            && other.mode !== 'fixed'
                            && leisure.mode !== 'fixed'
                            && this.normalizeLeisureName(other.name) === this.normalizeLeisureName(leisure.name))
                        .map(other => other.person)
                        .filter((name, index, list) => name && list.indexOf(name) === index);
                    const commonBadge = commonWith.length > 0
                        ? `<span class="leisure-badge leisure-commun"><i class="fas fa-users"></i> En commun avec ${this.escapeHtml(commonWith.join(', '))}</span>`
                        : '';
                    const detail = leisure.mode === 'fixed'
                        ? `<span class="leisure-badge leisure-fixed"><i class="fas fa-clock"></i> Fixe \u00b7 ${this.escapeHtml(leisure.start)} - ${this.escapeHtml(leisure.end)}</span>`
                        : `<span class="leisure-badge leisure-random"><i class="fas fa-dice"></i> Al\u00e9atoire \u00b7 ${leisure.duration} min</span>`;
                    const surSiteBadge = leisure.possibleSurSite
                        ? `<span class="leisure-badge leisure-sursite"><i class="fas fa-building"></i> Possible sur site le midi</span>`
                        : '';
                    const ecranBadge = leisure.ecran
                        ? `<span class="leisure-badge leisure-ecran"><i class="fas fa-tv"></i> Écran</span>`
                        : '';
                    const obligationBadge = leisure.type === 'obligation'
                        ? `<span class="leisure-badge leisure-obligation"><i class="fas fa-exclamation-circle"></i> Obligation</span>`
                        : '';
                    return `
                        <div class="ritual-task-row">
                            <span class="ritual-task-name">${this.escapeHtml(leisure.name)}</span>
                            ${obligationBadge}
                            ${dayBadge}
                            ${detail}
                            ${travelBadge}
                            ${surSiteBadge}
                            ${ecranBadge}
                            ${accompagnantBadge}
                            ${commonBadge}
                            <span class="card-actions">
                                <button class="btn-edit" onclick="app.openLeisureForm(${globalIndex})">
                                    <i class="fas fa-edit"></i>
                                </button>
                                <button class="btn-delete" onclick="app.deleteLeisure(${globalIndex})">
                                    <i class="fas fa-trash"></i>
                                </button>
                            </span>
                        </div>
                    `;
                }).join('');
            return `
                <div class="ritual-person-card">
                    <div class="ritual-person-header">
                        <span class="member-name">${this.escapeHtml(member.name)}</span>
                        <span class="ritual-total">${leisures.length} activit\u00e9(s)</span>
                    </div>
                    <div class="ritual-tasks">${rows}</div>
                    <button class="btn-secondary" onclick="app.openLeisureForm()">
                        <i class="fas fa-plus"></i> Ajouter une activit\u00e9
                    </button>
                </div>
            `;
        }).join('');
    }

    // ===== Agenda : journ\u00e9e type par personne =====
    normalizeStatus(status) {
        if (status === "\u00c0 l'\u00e9cole") return '\u00c9cole';
        return status;
    }

    isSchoolStatus(status) {
        return typeof status === 'string' && status.indexOf('\u00c9cole') === 0;
    }

    statusHasPart(status, part) {
        return typeof status === 'string' && status.split('/').indexOf(part) !== -1;
    }

    formatMinutes(minutes) {
        const m = ((Math.max(0, Math.round(minutes)) % 1440) + 1440) % 1440;
        return `${Math.floor(m / 60)}h${String(m % 60).padStart(2, '0')}`;
    }

    hashString(text) {
        let hash = 0;
        for (let i = 0; i < text.length; i++) {
            hash = (hash * 31 + text.charCodeAt(i)) | 0;
        }
        return Math.abs(hash);
    }

    getAgendaSeed() {
        return parseInt(this.agendaSeed, 10) || 0;
    }

    regenerateAgenda() {
        this.agendaSeed = this.getAgendaSeed() + 1;
        localStorage.setItem('agendaSeed', JSON.stringify(this.agendaSeed));
        this.renderAgenda();
    }

    getDayStatusFor(member, dayIndex) {
        return this.normalizeStatus(this.getDayStatus(member, dayIndex));
    }

    isAdult(member) {
        return (parseInt(member.age, 10) || 0) >= 18;
    }

    getEscortAdultIndex(dayIndex) {
        const adults = this.members
            .map((member, index) => ({ member, index }))
            .filter(entry => this.isAdult(entry.member));
        if (adults.length === 0) return -1;

        const priority = ['En cong\u00e9s', 'T\u00e9l\u00e9travail'];
        for (const preferred of priority) {
            const match = adults.find(entry => this.getDayStatusFor(entry.member, dayIndex) === preferred);
            if (match) return match.index;
        }
        return adults[0].index;
    }

    getSchoolEscortIndex(dayIndex) {
        const childGoesToSchool = this.members.some(member => this.isSchoolStatus(this.getDayStatusFor(member, dayIndex)));
        if (!childGoesToSchool) return -1;
        return this.getEscortAdultIndex(dayIndex);
    }

    getSchoolEscortTimes(dayIndex) {
        let firstStart = null;
        let lastEnd = null;
        this.members.forEach(member => {
            const status = this.getDayStatusFor(member, dayIndex);
            if (!this.isSchoolStatus(status)) return;
            firstStart = firstStart === null
                ? this.schoolSchedule[0].start
                : Math.min(firstStart, this.schoolSchedule[0].start);
            const dayEnd = this.statusHasPart(status, 'Garderie')
                ? this.garderieSchedule[this.garderieSchedule.length - 1].end
                : this.schoolSchedule[this.schoolSchedule.length - 1].end;
            lastEnd = lastEnd === null ? dayEnd : Math.max(lastEnd, dayEnd);
        });
        return firstStart === null ? null : { firstStart, lastEnd };
    }

    getGarderieEscortIndex(dayIndex) {
        const childNeedsEscort = this.members.some(member =>
            this.isSchoolStatus(this.getDayStatusFor(member, dayIndex)) &&
            this.statusHasPart(this.getDayStatusFor(member, dayIndex), 'Garderie')
        );
        if (!childNeedsEscort) return -1;
        return this.getEscortAdultIndex(dayIndex);
    }

    computeFreeGaps(busyBlocks, endMinutes, startMinutes = this.dayStart) {
        const busy = busyBlocks
            .map(block => ({ start: block.start, end: block.end }))
            .sort((a, b) => a.start - b.start);
        const merged = [];
        busy.forEach(interval => {
            const last = merged[merged.length - 1];
            if (last && interval.start <= last.end) {
                last.end = Math.max(last.end, interval.end);
            } else {
                merged.push({ start: interval.start, end: interval.end });
            }
        });

        const gaps = [];
        let cursor = startMinutes;
        merged.forEach(interval => {
            if (interval.start > cursor) {
                gaps.push({ start: cursor, end: Math.min(interval.start, endMinutes) });
            }
            cursor = Math.max(cursor, interval.end);
        });
        if (cursor < endMinutes) {
            gaps.push({ start: cursor, end: endMinutes });
        }
        return gaps.filter(gap => gap.end > gap.start);
    }

    getBedtime(member) {
        const bedtime = this.parseTimeToMinutes(member.bedtime);
        if (bedtime === null) return this.defaultBedtime;
        return bedtime < 360 ? bedtime + 1440 : bedtime;
    }

    getWakeTime(member) {
        const wake = this.parseTimeToMinutes(member.wakeTime);
        return wake === null ? this.dayStart : wake;
    }

    getSurSiteMiddayWindow(member, dayIndex) {
        if (this.getDayStatusFor(member, dayIndex) !== 'Sur site') return null;
        const slots = this.onSiteWorkSchedule;
        if (slots.length < 2) return null;
        return { start: slots[0].end, end: slots[slots.length - 1].start };
    }

    leisureAllowedMidday(leisure) {
        return Boolean(leisure && leisure.possibleSurSite);
    }

    getDailyScreenBudget(member) {
        const weekly = parseInt(member.screenTime, 10) || 0;
        return weekly > 0 ? Math.round(weekly / 7) : null;
    }

    getMealTimes() {
        const lunch = this.parseTimeToMinutes(this.familySettings.lunchTime);
        const dinner = this.parseTimeToMinutes(this.familySettings.dinnerTime);
        return {
            lunch: lunch === null ? 720 : lunch,
            dinner: dinner === null ? 1140 : dinner,
            duration: parseInt(this.familySettings.mealDuration, 10) || 60
        };
    }

    getDayTaskAssignments(member, dayIndex) {
        if (!this.isValidDistribution(this.distribution)) return [];
        const day = this.distribution.days.find(d => d.dayIndex === dayIndex);
        if (!day || !Array.isArray(day.entries)) return [];
        const entry = day.entries.find(e => e.member && e.member.name === member.name);
        if (!entry || !Array.isArray(entry.assigned)) return [];
        return entry.assigned.filter(t => t && !t.done && t.title);
    }

    buildDayBlocks(member, memberIndex, dayIndex, options = {}) {
        const status = this.getDayStatusFor(member, dayIndex);
        const blocks = [];
        const bedtime = this.getBedtime(member);
        const wake = this.getWakeTime(member);

        if (this.isSchoolStatus(status)) {
            this.schoolSchedule.forEach((slot, index) => {
                blocks.push({
                    start: slot.start,
                    end: slot.end,
                    label: index === 0 ? '\u00c9cole (matin)' : '\u00c9cole (apr\u00e8s-midi)',
                    type: 'ecole'
                });
                if (this.statusHasPart(status, 'Cantine') && index === 0) {
                    this.cantineSchedule.forEach(slot2 => {
                        blocks.push({ start: slot2.start, end: slot2.end, label: 'Cantine', type: 'cantine' });
                    });
                }
            });
            if (this.statusHasPart(status, 'Garderie')) {
                this.garderieSchedule.forEach(slot => {
                    blocks.push({ start: slot.start, end: slot.end, label: 'Garderie', type: 'garderie' });
                });
            }
            const firstStart = Math.min(...blocks.map(block => block.start));
            const lastEnd = Math.max(...blocks.map(block => block.end));
            blocks.push({
                start: firstStart - this.schoolTravelMinutes,
                end: firstStart,
                label: 'Trajet (aller)',
                type: 'trajet'
            });
            blocks.push({
                start: lastEnd,
                end: lastEnd + this.schoolTravelMinutes,
                label: 'Trajet (retour)',
                type: 'trajet'
            });
        } else if (status === 'T\u00e9l\u00e9travail') {
            this.remoteWorkSchedule.forEach(slot => {
                blocks.push({ start: slot.start, end: slot.end, label: 'Travail (t\u00e9l\u00e9travail)', type: 'travail' });
            });
        } else if (status === 'Sur site') {
            const firstStart = this.onSiteWorkSchedule[0].start;
            const lastEnd = this.onSiteWorkSchedule[this.onSiteWorkSchedule.length - 1].end;
            blocks.push({
                start: firstStart - this.onSiteTravelMinutes,
                end: firstStart,
                label: 'Trajet vers le travail (aller)',
                type: 'trajet'
            });
            this.onSiteWorkSchedule.forEach(slot => {
                blocks.push({ start: slot.start, end: slot.end, label: 'Travail (sur site)', type: 'travail' });
            });
            blocks.push({
                start: lastEnd,
                end: lastEnd + this.onSiteTravelMinutes,
                label: 'Trajet retour du travail',
                type: 'trajet'
            });
        }

        const meals = this.getMealTimes();

        const lunchCovered = this.isSchoolStatus(status) && this.statusHasPart(status, 'Cantine');
        if (!lunchCovered) {
            blocks.push({
                start: meals.lunch,
                end: meals.lunch + meals.duration,
                label: 'D\u00e9jeuner',
                type: 'repas'
            });
        }

        blocks.push({
            start: meals.dinner,
            end: Math.min(meals.dinner + meals.duration, Math.max(meals.dinner, bedtime - 15)),
            label: 'D\u00eener',
            type: 'repas'
        });

        blocks.push({
            start: Math.max(wake, bedtime - 15),
            end: bedtime,
            label: 'Coucher',
            type: 'coucher'
        });

        const escortIndex = this.getGarderieEscortIndex(dayIndex);
        const schoolEscortIndex = this.getSchoolEscortIndex(dayIndex);
        if (escortIndex === memberIndex) {
            this.garderieSchedule.forEach(slot => {
                if (schoolEscortIndex !== memberIndex) {
                    blocks.push({
                        start: slot.end,
                        end: slot.end + this.garderieEscortMinutes,
                        label: 'Trajet garderie (retour)',
                        type: 'trajet'
                    });
                }
            });
        }

        const schoolEscortTimes = this.getSchoolEscortTimes(dayIndex);
        if (schoolEscortIndex === memberIndex && schoolEscortTimes) {
            blocks.push({
                start: schoolEscortTimes.firstStart - this.schoolTravelMinutes,
                end: schoolEscortTimes.firstStart,
                label: 'Trajet \u00e9cole (aller \u2014 accompagnement)',
                type: 'trajet'
            });
            blocks.push({
                start: schoolEscortTimes.lastEnd,
                end: schoolEscortTimes.lastEnd + this.schoolTravelMinutes,
                label: 'Trajet \u00e9cole (retour \u2014 accompagnement)',
                type: 'trajet'
            });
        }

        const schoolDay = this.isSchoolStatus(status);
        const screenBudget = this.getDailyScreenBudget(member);
        let screenUsed = 0;
        const screenRemaining = () => screenBudget === null ? Infinity : Math.max(0, screenBudget - screenUsed);

        this.getPersonLeisures(member.name).forEach(leisure => {
            if (leisure.mode !== 'fixed' || !leisure.start || !leisure.end) return;
            if (!this.leisureMatchesDay(leisure, dayIndex)) return;
            const start = this.parseTimeToMinutes(leisure.start);
            const end = this.parseTimeToMinutes(leisure.end);
            if (start === null || end === null || end <= start) return;
            let effEnd = end;
            if (leisure.ecran) {
                if (schoolDay) return;
                const remaining = screenRemaining();
                if (remaining <= 0) return;
                effEnd = Math.min(end, start + remaining);
            }
            const travel = parseInt(leisure.travel, 10) || 0;
            if (travel > 0) {
                blocks.push({ start: start - travel, end: start, label: `Trajet \u2014 ${leisure.name} (aller)`, type: 'trajet', accompagnant: leisure.accompagnant || '' });
            }
            blocks.push({ start, end: effEnd, label: this.leisureBlockLabel(leisure), type: leisure.type === 'obligation' ? 'obligation' : 'loisir', accompagnant: leisure.accompagnant || '' });
            if (travel > 0) {
                blocks.push({ start: effEnd, end: effEnd + travel, label: `Trajet \u2014 ${leisure.name} (retour)`, type: 'trajet', accompagnant: leisure.accompagnant || '' });
            }
            if (leisure.ecran) screenUsed += effEnd - start;
        });

        if (!options.skipAccompagnements) {
            this.members.forEach((other, otherIndex) => {
                if (otherIndex === memberIndex) return;
                if (this.isAdult(other)) return;
                const otherBlocks = this.buildDayBlocks(other, otherIndex, dayIndex, { skipAccompagnements: true });
                otherBlocks.forEach(block => {
                    if (block.accompagnant && block.accompagnant === member.name) {
                        blocks.push({ start: block.start, end: block.end, label: `${block.label} \u2014 avec ${other.name}`, type: block.type });
                    }
                });
            });
        }

        let gaps = this.computeFreeGaps(blocks, bedtime, wake);

        const placeInGaps = (start, end) => {
            for (let i = 0; i < gaps.length; i++) {
                const gap = gaps[i];
                if (start >= gap.start && end <= gap.end) {
                    const pieces = [];
                    if (start > gap.start) pieces.push({ start: gap.start, end: start });
                    if (gap.end > end) pieces.push({ start: end, end: gap.end });
                    gaps.splice(i, 1, ...pieces);
                    return true;
                }
            }
            return false;
        };

        const morningTasks = this.getRitualTasks('morning', member.name);
        if (morningTasks.length > 0 && gaps.length > 0) {
            const firstGap = gaps[0];
            let cursor = firstGap.start;
            const placed = [];
            morningTasks.forEach(task => {
                const duration = parseInt(task.duration, 10) || 0;
                if (duration <= 0 || cursor + duration > firstGap.end) return;
                placed.push({ start: cursor, end: cursor + duration, label: task.name, type: 'rituel-matin', accompagnant: task.accompagnant || '' });
                cursor += duration;
            });
            if (placed.length > 0) {
                placed.forEach(block => blocks.push(block));
                gaps[0] = { start: cursor, end: firstGap.end };
                if (gaps[0].end <= gaps[0].start) gaps.shift();
            }
        }

        const eveningTasks = this.getRitualTasks('evening', member.name);
        if (eveningTasks.length > 0 && gaps.length > 0) {
            const lastGap = gaps[gaps.length - 1];
            let cursor = lastGap.end;
            const placed = [];
            [...eveningTasks].reverse().forEach(task => {
                const duration = parseInt(task.duration, 10) || 0;
                if (duration <= 0 || cursor - duration < lastGap.start) return;
                placed.unshift({ start: cursor - duration, end: cursor, label: task.name, type: 'rituel-soir', accompagnant: task.accompagnant || '' });
                cursor -= duration;
            });
            if (placed.length > 0) {
                placed.forEach(block => blocks.push(block));
                gaps[gaps.length - 1] = { start: lastGap.start, end: cursor };
                if (gaps[gaps.length - 1].end <= gaps[gaps.length - 1].start) gaps.pop();
            }
        }

        const middayWindow = this.getSurSiteMiddayWindow(member, dayIndex);
        const isMiddayGap = gap => middayWindow && gap.start < middayWindow.end && gap.end > middayWindow.start;
        const universalMiddayGap = gap => gap.start < 840 && gap.end > 720;
        const middayBlocked = (leisure, gap) => {
            if (this.leisureAllowedMidday(leisure)) return false;
            return leisure.type === 'obligation' ? universalMiddayGap(gap) : isMiddayGap(gap);
        };
        const placedLeisureNames = new Set();
        const sharedSlots = (options.skipRandomLeisures || options.skipAccompagnements)
            ? {}
            : this.getSharedLeisureSlots(dayIndex);
        const randomLeisures = options.skipRandomLeisures
            ? []
            : this.getPersonLeisures(member.name)
                .filter(leisure => leisure.mode !== 'fixed' && this.leisureMatchesDay(leisure, dayIndex))
                .sort((a, b) => {
                    const oa = a.type === 'obligation' ? 0 : 1;
                    const ob = b.type === 'obligation' ? 0 : 1;
                    if (oa !== ob) return oa - ob;
                    return this.hashString(this.getAgendaSeed() + '|' + member.name + '|' + dayIndex + '|' + a.name)
                        - this.hashString(this.getAgendaSeed() + '|' + member.name + '|' + dayIndex + '|' + b.name);
                });
        randomLeisures.forEach(leisure => {
            const shared = sharedSlots[this.normalizeLeisureName(leisure.name)];
            if (!shared || !shared.people.includes(member.name)) return;
            if (middayBlocked(leisure, shared)) return;
            if (leisure.ecran && (schoolDay || shared.end - shared.start > screenRemaining())) return;
            const travel = parseInt(leisure.travel, 10) || 0;
            const others = shared.people.filter(p => p !== member.name);
            const label = others.length > 0
                ? `${this.leisureBlockLabel(leisure)} (avec ${others.join(', ')})`
                : this.leisureBlockLabel(leisure);
            if (travel > 0) {
                blocks.push({ start: shared.start - travel, end: shared.start, label: `Trajet \u2014 ${leisure.name} (aller)`, type: 'trajet', accompagnant: leisure.accompagnant || '' });
            }
            blocks.push({ start: shared.start, end: shared.end, label, type: leisure.type === 'obligation' ? 'obligation' : 'loisir', accompagnant: leisure.accompagnant || '' });
            placedLeisureNames.add(leisure.name);
            if (leisure.ecran) screenUsed += shared.end - shared.start;
            if (travel > 0) {
                blocks.push({ start: shared.end, end: shared.end + travel, label: `Trajet \u2014 ${leisure.name} (retour)`, type: 'trajet', accompagnant: leisure.accompagnant || '' });
            }
            placeInGaps(shared.start - travel, shared.end + travel);
        });
        randomLeisures.forEach(leisure => {
            const duration = parseInt(leisure.duration, 10) || 0;
            if (duration <= 0) return;
            if (leisure.ecran && schoolDay) return;
            const effDuration = Math.min(duration, leisure.ecran ? screenRemaining() : Infinity);
            if (effDuration <= 0) return;
            const travel = parseInt(leisure.travel, 10) || 0;
            const shared = sharedSlots[this.normalizeLeisureName(leisure.name)];
            if (shared && shared.people.includes(member.name)) return;
            const required = duration + travel * 2;
            const offset = this.hashString(this.getAgendaSeed() + '|' + member.name + '|' + dayIndex + '|' + leisure.name);
            let placedLeisure = false;
            for (let step = 0; step < gaps.length && !placedLeisure; step++) {
                const gap = gaps[(offset + step) % gaps.length];
                if (middayBlocked(leisure, gap)) continue;
                if (gap.end - gap.start >= required) {
                    const slack = gap.end - gap.start - required;
                    const start = leisure.type === 'obligation'
                        ? gap.start + travel
                        : gap.start + travel + Math.floor((slack / 5) * ((offset % 100) / 100)) * 5;
                    if (travel > 0) {
                        blocks.push({ start: start - travel, end: start, label: `Trajet \u2014 ${leisure.name} (aller)`, type: 'trajet', accompagnant: leisure.accompagnant || '' });
                    }
                    blocks.push({ start, end: start + effDuration, label: this.leisureBlockLabel(leisure), type: leisure.type === 'obligation' ? 'obligation' : 'loisir', accompagnant: leisure.accompagnant || '' });
                    if (travel > 0) {
                        blocks.push({ start: start + effDuration, end: start + effDuration + travel, label: `Trajet \u2014 ${leisure.name} (retour)`, type: 'trajet', accompagnant: leisure.accompagnant || '' });
                    }
                    placeInGaps(start - travel, start + effDuration + travel);
                    placedLeisureNames.add(leisure.name);
                    if (leisure.ecran) screenUsed += effDuration;
                    placedLeisure = true;
                }
            }
            if (!placedLeisure) {
                for (let step = 0; step < gaps.length && !placedLeisure; step++) {
                    const gap = gaps[(offset + step) % gaps.length];
                    if (middayBlocked(leisure, gap)) continue;
                    const gapLength = gap.end - gap.start;
                    if (gapLength < Math.min(15, effDuration)) continue;
                    let start = gap.start;
                    let placedDuration = Math.min(effDuration, gapLength);
                    let withTravel = false;
                    if (travel > 0 && gapLength >= travel * 2 + 10) {
                        start = gap.start + travel;
                        placedDuration = Math.min(effDuration, gapLength - travel * 2);
                        withTravel = true;
                    }
                    if (placedDuration <= 0) continue;
                    if (withTravel) {
                        blocks.push({ start: start - travel, end: start, label: `Trajet \u2014 ${leisure.name} (aller)`, type: 'trajet', accompagnant: leisure.accompagnant || '' });
                    }
                    blocks.push({ start, end: start + placedDuration, label: this.leisureBlockLabel(leisure), type: leisure.type === 'obligation' ? 'obligation' : 'loisir', accompagnant: leisure.accompagnant || '' });
                    if (withTravel) {
                        blocks.push({ start: start + placedDuration, end: start + placedDuration + travel, label: `Trajet \u2014 ${leisure.name} (retour)`, type: 'trajet', accompagnant: leisure.accompagnant || '' });
                    }
                    placeInGaps(withTravel ? start - travel : start, start + placedDuration + (withTravel ? travel : 0));
                    placedLeisureNames.add(leisure.name);
                    if (leisure.ecran) screenUsed += placedDuration;
                    placedLeisure = true;
                }
            }
        });

        const dayTasks = this.getDayTaskAssignments(member, dayIndex);
        dayTasks.forEach(task => {
            const duration = parseInt(task.duration, 10) || 0;
            if (duration <= 0) return;
            for (let i = 0; i < gaps.length; i++) {
                const gap = gaps[i];
                if (gap.end - gap.start >= duration) {
                    blocks.push({ start: gap.start, end: gap.start + duration, label: `T\u00e2che : ${task.title}`, type: 'tache' });
                    gaps[i] = { start: gap.start + duration, end: gap.end };
                    if (gaps[i].end <= gaps[i].start) gaps.splice(i, 1);
                    break;
                }
            }
        });

        const fillPool = randomLeisures.filter(leisure => {
            if ((parseInt(leisure.duration, 10) || 0) <= 0) return false;
            const shared = sharedSlots[this.normalizeLeisureName(leisure.name)];
            return !(shared && shared.people.includes(member.name));
        });
        if (fillPool.length > 0) {
            const orderedPool = [
                ...fillPool.filter(leisure => !placedLeisureNames.has(leisure.name)),
                ...fillPool.filter(leisure => placedLeisureNames.has(leisure.name))
            ];
            const usedObligations = new Set(fillPool
                .filter(leisure => leisure.type === 'obligation' && placedLeisureNames.has(leisure.name))
                .map(leisure => leisure.name));
            const leisureFitsGap = (leisure, gap) => {
                if (middayBlocked(leisure, gap)) return false;
                if (leisure.ecran && (schoolDay || screenRemaining() <= 0)) return false;
                if (leisure.type === 'obligation' && usedObligations.has(leisure.name)) return false;
                return true;
            };
            let poolIndex = 0;
            let lastFillName = '';
            let lastFillBlock = null;
            let guard = 0;
            while (guard++ < 200) {
                const gapIndex = gaps.findIndex(gap => {
                    if (gap.end - gap.start < 15) return false;
                    return orderedPool.some(leisure => leisureFitsGap(leisure, gap));
                });
                if (gapIndex === -1) break;
                const gap = gaps[gapIndex];
                const poolForGap = orderedPool.filter(leisure => leisureFitsGap(leisure, gap));
                let leisure = poolForGap[poolIndex % poolForGap.length];
                if (leisure.name === lastFillName && poolForGap.length > 1) {
                    poolIndex += 1;
                    leisure = poolForGap[poolIndex % poolForGap.length];
                }
                poolIndex += 1;
                lastFillName = leisure.name;
                const placedDuration = Math.min(parseInt(leisure.duration, 10) || 0, gap.end - gap.start, leisure.ecran ? screenRemaining() : Infinity);
                if (placedDuration <= 0) continue;
                const accompagnant = leisure.accompagnant || '';
                const fillType = leisure.type === 'obligation' ? 'obligation' : 'loisir';
                if (lastFillBlock
                    && lastFillBlock.label === this.leisureBlockLabel(leisure)
                    && lastFillBlock.end === gap.start
                    && lastFillBlock.accompagnant === accompagnant
                    && lastFillBlock.type === fillType) {
                    lastFillBlock.end = gap.start + placedDuration;
                } else {
                    lastFillBlock = { start: gap.start, end: gap.start + placedDuration, label: this.leisureBlockLabel(leisure), type: fillType, accompagnant };
                    blocks.push(lastFillBlock);
                }
                if (leisure.ecran) screenUsed += placedDuration;
                if (leisure.type === 'obligation') usedObligations.add(leisure.name);
                placeInGaps(gap.start, gap.start + placedDuration);
            }
        }

        gaps.forEach(gap => {
            if (gap.end - gap.start >= 20) {
                blocks.push({
                    start: gap.start,
                    end: gap.end,
                    label: 'Temps libre (\u00e0 planifier en auto)',
                    type: 'libre'
                });
            }
        });

        blocks.sort((a, b) => a.start - b.start || a.end - b.end);
        const merged = [];
        blocks.forEach(block => {
            const prev = merged[merged.length - 1];
            if (prev
                && (prev.type === 'loisir' || prev.type === 'obligation')
                && prev.type === block.type
                && prev.label === block.label
                && prev.accompagnant === block.accompagnant
                && prev.end === block.start) {
                prev.end = block.end;
            } else {
                merged.push(block);
            }
        });
        return merged;
    }

    parseTimeToMinutes(value) {
        if (typeof value !== 'string' || value.indexOf(':') === -1) return null;
        const parts = value.split(':');
        const hours = parseInt(parts[0], 10);
        const minutes = parseInt(parts[1], 10);
        if (isNaN(hours) || isNaN(minutes)) return null;
        return hours * 60 + minutes;
    }

    setAgendaPdfStatus(message = '', type = '') {
        const element = document.getElementById('agendaPdfStatus');
        if (!element) return;
        element.textContent = message;
        element.classList.toggle('error', type === 'error');
        element.classList.toggle('success', type === 'success');
    }

    pdfTextHex(value) {
        const special = {
            '€': 128, '‘': 145, '’': 146, '“': 147, '”': 148,
            '•': 149, '–': 150, '—': 151, '…': 133, 'œ': 156, 'Œ': 140
        };
        let hex = '';
        const text = String(value ?? '').replace(/[\r\n\t]+/g, ' ');
        for (const char of text) {
            const code = char.codePointAt(0);
            let byte = special[char];
            if (byte === undefined && ((code >= 32 && code <= 126) || (code >= 160 && code <= 255))) {
                byte = code;
            }
            if (byte === undefined) byte = 63;
            hex += byte.toString(16).padStart(2, '0').toUpperCase();
        }
        return `<${hex}>`;
    }

    pdfWrapText(value, maxChars) {
        const words = String(value ?? '').split(/\s+/).filter(Boolean);
        const lines = [];
        let current = '';
        words.forEach(word => {
            if (word.length > maxChars) {
                if (current) {
                    lines.push(current);
                    current = '';
                }
                for (let index = 0; index < word.length; index += maxChars) {
                    const part = word.slice(index, index + maxChars);
                    if (part.length === maxChars) lines.push(part);
                    else current = part;
                }
                return;
            }
            const candidate = current ? `${current} ${word}` : word;
            if (candidate.length > maxChars && current) {
                lines.push(current);
                current = word;
            } else {
                current = candidate;
            }
        });
        if (current) lines.push(current);
        return lines.length > 0 ? lines : [''];
    }

    getAgendaPdfBlockStyle(type) {
        const styles = {
            'rituel-matin': { rgb: [0.608, 0.349, 0.714], alpha: 0.10 },
            'rituel-soir': { rgb: [0.608, 0.349, 0.714], alpha: 0.10 },
            'travail': { rgb: [0.161, 0.502, 0.725], alpha: 0.10 },
            'ecole': { rgb: [0.161, 0.502, 0.725], alpha: 0.10 },
            'cantine': { rgb: [0.161, 0.502, 0.725], alpha: 0.10 },
            'garderie': { rgb: [0.161, 0.502, 0.725], alpha: 0.10 },
            'trajet': { rgb: [0.498, 0.549, 0.553], alpha: 0.12 },
            'repas': { rgb: [0.902, 0.494, 0.133], alpha: 0.10 },
            'loisir': { rgb: [0.153, 0.682, 0.376], alpha: 0.10 },
            'obligation': { rgb: [0.906, 0.298, 0.235], alpha: 0.10 },
            'libre': { rgb: [0.690, 0.722, 0.737], alpha: 0 },
            'conges': { rgb: [0.945, 0.769, 0.059], alpha: 0.10 },
            'tache': { rgb: [0.902, 0.494, 0.133], alpha: 0.12 },
            'coucher': { rgb: [0.204, 0.286, 0.369], alpha: 0.12 }
        };
        const style = styles[type] || { rgb: [0.800, 0.800, 0.800], alpha: 0.08 };
        const format = values => values.map(value => value.toFixed(3)).join(' ');
        return {
            bar: format(style.rgb),
            background: format(style.rgb.map(value => value * style.alpha + (1 - style.alpha)))
        };
    }

    createAgendaPdf(member, memberIndex, dayIndex) {
        const pages = [];
        let operations = [];
        let y = 800;
        const startNewPage = () => {
            if (operations.length > 0) pages.push(operations.join('\n'));
            operations = [];
            y = 800;
        };
        const ensureSpace = (needed = 18) => {
            if (y - needed < 42) startNewPage();
        };
        const drawText = (text, font, size, color, x, lineY) => {
            operations.push(`${color} rg`);
            operations.push(`BT /${font} ${size} Tf 1 0 0 1 ${x} ${lineY.toFixed(2)} Tm ${this.pdfTextHex(text)} Tj ET`);
        };
        const addLine = (text, font = 'F1', size = 10, color = '0.173 0.243 0.314', x = 42) => {
            ensureSpace(size + 6);
            drawText(text, font, size, color, x, y);
            y -= size + 5;
        };
        const addWrapped = (text, font = 'F1', size = 10, maxChars = 82) => {
            this.pdfWrapText(text, maxChars).forEach(line => addLine(line, font, size));
        };
        const addBlockRowLine = (time, label, type, showTime) => {
            const size = 10;
            ensureSpace(size + 6);
            const style = this.getAgendaPdfBlockStyle(type);
            const height = size + 6;
            const backgroundY = y - 3;
            operations.push(`${style.background} rg 42 ${backgroundY.toFixed(2)} 511 ${height} re f`);
            operations.push(`${style.bar} rg 42 ${backgroundY.toFixed(2)} 4 ${height} re f`);
            if (showTime) drawText(time, 'F2', size, '0.173 0.243 0.314', 52, y);
            drawText(label, 'F1', size, '0.173 0.243 0.314', 170, y);
            y -= size + 5;
        };
        const addTableHeader = () => {
            const size = 10;
            ensureSpace(22);
            const height = 20;
            const backgroundY = y - 3;
            operations.push(`0.930 0.920 1.000 rg 42 ${backgroundY.toFixed(2)} 511 ${height} re f`);
            operations.push(`0.424 0.388 1.000 rg 42 ${backgroundY.toFixed(2)} 4 ${height} re f`);
            drawText('Horaire', 'F2', size, '0.173 0.243 0.314', 52, y);
            drawText('Activité', 'F2', size, '0.173 0.243 0.314', 170, y);
            y -= 22;
        };

        operations.push('0.424 0.388 1.000 rg 42 812 511 4 re f');
        addLine('Plannificateur Maison', 'F2', 18, '0.424 0.388 1.000');
        addLine(`Agenda de ${member.name} — ${this.daysOfWeek[dayIndex]}`, 'F2', 14);
        addLine(`Statut : ${this.getDayStatusFor(member, dayIndex)}`, 'F1', 10);
        addLine(`Généré le ${new Date().toLocaleDateString('fr-FR')}`, 'F1', 9);
        y -= 10;

        const blocks = this.buildDayBlocks(member, memberIndex, dayIndex);
        if (blocks.length === 0) {
            addWrapped('Aucun bloc planifié pour ce jour.');
        } else {
            addTableHeader();
            blocks.forEach(block => {
                const time = `${this.formatMinutes(block.start)} - ${this.formatMinutes(block.end)}`;
                const lines = this.pdfWrapText(block.label || 'Activité', 62);
                lines.forEach((line, index) => {
                    addBlockRowLine(time, line, block.type, index === 0);
                });
                y -= 3;
            });
        }
        if (operations.length > 0) pages.push(operations.join('\n'));

        const objects = [];
        const pageIds = pages.map((page, index) => 5 + index * 2);
        objects[1] = '<< /Type /Catalog /Pages 2 0 R >>';
        objects[2] = `<< /Type /Pages /Kids [${pageIds.map(id => `${id} 0 R`).join(' ')}] /Count ${pages.length} >>`;
        objects[3] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>';
        objects[4] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>';
        pages.forEach((content, index) => {
            const pageId = pageIds[index];
            const contentId = pageId + 1;
            const stream = `${content}\n`;
            objects[pageId] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentId} 0 R >>`;
            objects[contentId] = `<< /Length ${stream.length} >>\nstream\n${stream}endstream`;
        });

        let pdf = '%PDF-1.4\n';
        const offsets = [0];
        for (let index = 1; index < objects.length; index++) {
            offsets[index] = pdf.length;
            pdf += `${index} 0 obj\n${objects[index]}\nendobj\n`;
        }
        const xrefOffset = pdf.length;
        pdf += `xref\n0 ${objects.length}\n0000000000 65535 f \n`;
        for (let index = 1; index < objects.length; index++) {
            pdf += `${String(offsets[index]).padStart(10, '0')} 00000 n \n`;
        }
        pdf += `trailer\n<< /Size ${objects.length} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

        const slug = String(member.name).normalize('NFD').replace(/[\u0300-\u036f]/g, '')
            .replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-+|-+$/g, '').toLowerCase() || 'personne';
        return {
            blob: new Blob([pdf], { type: 'application/pdf' }),
            fileName: `agenda-${slug}-jour-${dayIndex + 1}.pdf`,
            title: `Agenda de ${member.name} — ${this.daysOfWeek[dayIndex]}`
        };
    }

    downloadAgendaPdf(blob, fileName) {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    async exportAgendaDayPdf(dayIndex = this.currentAgendaDay) {
        const memberIndex = this.currentAgendaPerson;
        const member = this.members[memberIndex];
        if (!member) {
            alert('Ajoutez des membres dans Admin pour exporter un agenda.');
            return;
        }
        const safeDayIndex = Number.isInteger(dayIndex) && dayIndex >= 0 && dayIndex < 7
            ? dayIndex
            : this.currentAgendaDay;
        const { blob, fileName, title } = this.createAgendaPdf(member, memberIndex, safeDayIndex);
        const fallbackDownload = () => {
            this.downloadAgendaPdf(blob, fileName);
            this.setAgendaPdfStatus('PDF téléchargé. Joignez-le à votre message dans votre chat.', 'success');
        };

        if (typeof File === 'undefined' || typeof navigator === 'undefined' || !navigator.share) {
            fallbackDownload();
            return;
        }

        const file = new File([blob], fileName, { type: 'application/pdf' });
        let canShareFiles = false;
        try {
            canShareFiles = navigator.canShare ? navigator.canShare({ files: [file] }) : true;
        } catch (error) {
            canShareFiles = false;
        }
        if (!canShareFiles) {
            fallbackDownload();
            return;
        }

        try {
            await navigator.share({
                title,
                text: `Agenda de ${member.name} — ${this.daysOfWeek[safeDayIndex]}`,
                files: [file]
            });
            this.setAgendaPdfStatus('Partage ouvert. Choisissez votre application de chat.', 'success');
        } catch (error) {
            if (error.name === 'AbortError') return;
            this.downloadAgendaPdf(blob, fileName);
            this.setAgendaPdfStatus('Partage impossible : le PDF a été téléchargé.', 'error');
        }
    }

    renderAgenda() {
        const daysContainer = document.getElementById('agendaDays');
        const tabsContainer = document.getElementById('agendaTabs');
        const contentContainer = document.getElementById('agendaContent');
        if (!daysContainer || !tabsContainer || !contentContainer) return;

        daysContainer.innerHTML = this.daysOfWeek.map((day, index) => `
            <button class="agenda-day-btn ${index === this.currentAgendaDay ? 'active' : ''}" onclick="app.selectAgendaDay(${index})">${day}</button>
        `).join('');

        if (this.members.length === 0) {
            tabsContainer.innerHTML = '';
            contentContainer.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-calendar-alt"></i>
                    <p>Ajoutez des membres dans l'Admin pour voir leur agenda</p>
                </div>
            `;
            return;
        }

        if (this.currentAgendaPerson >= this.members.length) {
            this.currentAgendaPerson = 0;
        }

        tabsContainer.innerHTML = this.members.map((member, index) => `
            <button class="agenda-tab-btn ${index === this.currentAgendaPerson ? 'active' : ''}" onclick="app.selectAgendaPerson(${index})">
                <i class="fas fa-user"></i>
                <span>${this.escapeHtml(member.name)}</span>
            </button>
        `).join('');

        const member = this.members[this.currentAgendaPerson];
        const status = this.getDayStatusFor(member, this.currentAgendaDay);
        const blocks = this.buildDayBlocks(member, this.currentAgendaPerson, this.currentAgendaDay);

        const escortIndex = this.getGarderieEscortIndex(this.currentAgendaDay);
        const escortNote = escortIndex === this.currentAgendaPerson
            ? '<p class="agenda-note"><i class="fas fa-car"></i> Accompagnement garderie pr\u00e9vu aujourd\u2019hui (retour)</p>'
            : '';

        contentContainer.innerHTML = `
            <div class="agenda-day-card">
                <div class="agenda-day-header">
                    <h3>${this.escapeHtml(member.name)} \u2014 ${this.daysOfWeek[this.currentAgendaDay]}</h3>
                    <span class="status-badge ${this.getStatusClass(status)}">${status}</span>
                </div>
                ${escortNote}
                <div class="agenda-timeline">
                    ${blocks.map(block => `
                        <div class="agenda-block agenda-block-${block.type}">
                            <span class="agenda-time">${this.formatMinutes(block.start)} - ${this.formatMinutes(block.end)}</span>
                            <span class="agenda-label">${this.escapeHtml(block.label)}</span>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }

    selectAgendaDay(dayIndex) {
        this.currentAgendaDay = dayIndex;
        this.renderAgenda();
    }

    selectAgendaPerson(personIndex) {
        this.currentAgendaPerson = personIndex;
        this.renderAgenda();
    }

    // ===== Horaires & repas (Admin) =====
    renderScheduleSettings() {
        const lunchInput = document.getElementById('familyLunchTime');
        const dinnerInput = document.getElementById('familyDinnerTime');
        const mealDurationInput = document.getElementById('familyMealDuration');
        const bedtimesContainer = document.getElementById('familyBedtimes');
        if (!lunchInput || !dinnerInput || !mealDurationInput) return;

        lunchInput.value = this.familySettings.lunchTime || '12:00';
        dinnerInput.value = this.familySettings.dinnerTime || '19:00';
        mealDurationInput.value = this.familySettings.mealDuration || 30;

        if (bedtimesContainer) {
            bedtimesContainer.innerHTML = this.members.length === 0
                ? '<p class="ritual-empty">Aucun membre enregistr\u00e9</p>'
                : this.members.map((member, index) => `
                    <div class="ritual-task-row">
                        <span class="ritual-task-name">${this.escapeHtml(member.name)}</span>
                        <span class="bedtime-label"><i class="fas fa-sun"></i> R\u00e9veil</span>
                        <input type="time" class="wake-input" data-member-index="${index}" value="${this.escapeHtml(member.wakeTime || '07:00')}">
                        <span class="bedtime-label"><i class="fas fa-bed"></i> Coucher</span>
                        <input type="time" class="bedtime-input" data-member-index="${index}" value="${this.escapeHtml(member.bedtime || '20:30')}">
                        <span class="bedtime-label"><i class="fas fa-tv"></i> Écran/sem. (min)</span>
                        <input type="number" class="screen-input" data-member-index="${index}" min="0" step="15" value="${parseInt(member.screenTime, 10) || 0}">
                    </div>
                `).join('');
        }
    }

    saveScheduleSettings() {
        const lunch = document.getElementById('familyLunchTime').value;
        const dinner = document.getElementById('familyDinnerTime').value;
        const mealDuration = parseInt(document.getElementById('familyMealDuration').value, 10);

        if (!lunch || !dinner) {
            alert('Veuillez indiquer l\u2019heure du d\u00e9jeuner et du d\u00eener');
            return;
        }
        if (!mealDuration || mealDuration <= 0) {
            alert('Veuillez indiquer une dur\u00e9e de repas valide en minutes');
            return;
        }

        document.querySelectorAll('#familyBedtimes .wake-input').forEach(input => {
            const memberIndex = parseInt(input.dataset.memberIndex, 10);
            const member = this.members[memberIndex];
            if (member) {
                member.wakeTime = input.value || '07:00';
            }
        });

        document.querySelectorAll('#familyBedtimes .bedtime-input').forEach(input => {
            const memberIndex = parseInt(input.dataset.memberIndex, 10);
            const member = this.members[memberIndex];
            if (member) {
                member.bedtime = input.value || '20:30';
            }
        });

        document.querySelectorAll('#familyBedtimes .screen-input').forEach(input => {
            const memberIndex = parseInt(input.dataset.memberIndex, 10);
            const member = this.members[memberIndex];
            if (member) {
                member.screenTime = Math.max(0, parseInt(input.value, 10) || 0);
            }
        });

        this.familySettings = {
            lunchTime: lunch,
            dinnerTime: dinner,
            mealDuration
        };
        this.saveData();
        this.renderScheduleSettings();
        this.renderMembers();
    }

    // ===== Data Management =====
    saveData() {
        this.ensureManualMenuSelections();
        localStorage.setItem('members', JSON.stringify(this.members));
        localStorage.setItem('stores', JSON.stringify(this.stores));
        localStorage.setItem('meals', JSON.stringify(this.meals));
        localStorage.setItem('menuPlan', JSON.stringify(this.menuPlan));
        localStorage.setItem('menuGeneratedMeals', JSON.stringify(this.menuGeneratedMeals));
        localStorage.setItem('menuPersonalTitles', JSON.stringify(this.menuPersonalTitles));
        localStorage.setItem('menuPersonalMeals', JSON.stringify(this.menuPersonalMeals));
        localStorage.setItem('menuInitialProposals', JSON.stringify(this.menuInitialProposals));
        localStorage.setItem('menuPersonalInitialProposals', JSON.stringify(this.menuPersonalInitialProposals));
        localStorage.setItem('menuRatings', JSON.stringify(this.menuRatings));
        localStorage.setItem('menuRatingHistory', JSON.stringify(this.menuRatingHistory));
        localStorage.setItem('importedShopping', JSON.stringify(this.importedShopping));
        localStorage.setItem('menuAiRules', JSON.stringify(this.menuAiRules));
        localStorage.setItem('manualMenuSelections', JSON.stringify(this.manualMenuSelections));
        localStorage.setItem('appointments', JSON.stringify(this.appointments));
        localStorage.setItem('medicationOrders', JSON.stringify(this.medicationOrders));
        localStorage.setItem('houseTasks', JSON.stringify(this.houseTasks));
        localStorage.setItem('taskDistribution', JSON.stringify(this.distribution));
        localStorage.setItem('foods', JSON.stringify(this.foods));
        localStorage.setItem('rituals', JSON.stringify(this.rituals));
        localStorage.setItem('leisures', JSON.stringify(this.leisures));
        localStorage.setItem('familySettings', JSON.stringify(this.familySettings));
        localStorage.setItem('accountEntries', JSON.stringify(this.accountEntries));
        localStorage.setItem('accountBaseBalances', JSON.stringify(this.accountBaseBalances));
        localStorage.removeItem('accountBaseBalance');
    }
    
    renderAllAdminData() {
        this.renderMembers();
        this.renderStores();
        this.renderMeals();
        this.renderRituals();
        this.renderLeisures();
        this.renderScheduleSettings();
    }
    
    initializeAppointmentForms() {
        // Initialize month options for appointment form
        const monthSelect = document.getElementById('appointmentTargetMonth');
        if (monthSelect) {
            monthSelect.innerHTML = '<option value="">Sélectionnez un mois</option>' +
                this.months.map((month, index) => `
                    <option value="${index}">${month}</option>
                `).join('');
        }
        
        // Initialize year options for appointment form
        const yearSelect = document.getElementById('appointmentTargetYear');
        if (yearSelect) {
            const currentYear = new Date().getFullYear();
            yearSelect.innerHTML = Array.from({ length: 6 }, (_, offset) => currentYear + offset)
                .map(yearOption => `<option value="${yearOption}">${yearOption}</option>`)
                .join('');
            yearSelect.value = String(currentYear);
        }
        
        // Initialize person options for appointment form
        const appointmentPersonSelect = document.getElementById('appointmentPerson');
        if (appointmentPersonSelect) {
            appointmentPersonSelect.innerHTML = '<option value="">Aucune personne sélectionnée</option>' +
                this.members.map((member, index) => `
                    <option value="${index}">${this.escapeHtml(member.name)}</option>
                `).join('');
        }
        
        // Initialize reminder options
        const reminderSelect = document.getElementById('appointmentReminder');
        if (reminderSelect) {
            reminderSelect.innerHTML = '<option value="">Sélectionnez une période de rappel</option>' +
                this.reminderOptions.map(months => `
                    <option value="${months}">${months} mois avant</option>
                `).join('');
        }
        
        // Initialize person options for medication form
        const personSelect = document.getElementById('medicationPerson');
        if (personSelect) {
            personSelect.innerHTML = '<option value="">Sélectionnez une personne</option>' +
                this.members.map((member, index) => `
                    <option value="${index}">${member.name}</option>
                `).join('');
        }
    }
    
    closeAllForms() {
        document.querySelectorAll('.form-overlay').forEach(overlay => {
            overlay.classList.remove('active');
        });
        this.currentEditIndex = null;
        this.currentEditType = null;
    }
    
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    window.app = new PlannificateurMaison();
});
