// ==========================================
// 1. POPUP MODALS MANAGEMENT
// ==========================================
const servicesModal = document.getElementById('services-modal');
const contactModal = document.getElementById('contact-modal');
const loginModal = document.getElementById('login-modal');

const servicesNav = document.getElementById('services-nav');
const contactNav = document.getElementById('contact-nav');
const loginNav = document.getElementById('login-nav');

const closeServices = document.getElementById('close-services');
const closeContact = document.getElementById('close-contact');
const closeLogin = document.getElementById('close-login');

const tabLogin = document.getElementById('tab-login');
const tabRegister = document.getElementById('tab-register');
const formLogin = document.getElementById('form-login');
const formRegister = document.getElementById('form-register');

// Open Modals
servicesNav.addEventListener('click', (e) => { e.preventDefault(); servicesModal.classList.add('show-modal'); });
contactNav.addEventListener('click', (e) => { e.preventDefault(); contactModal.classList.add('show-modal'); });
loginNav.addEventListener('click', (e) => { e.preventDefault(); loginModal.classList.add('show-modal'); });

// Close Modals
closeServices.addEventListener('click', () => servicesModal.classList.remove('show-modal'));
closeContact.addEventListener('click', () => contactModal.classList.remove('show-modal'));
closeLogin.addEventListener('click', () => loginModal.classList.remove('show-modal'));

// Close modal via backdrop click
window.addEventListener('click', (e) => {
    if (e.target === servicesModal) servicesModal.classList.remove('show-modal');
    if (e.target === contactModal) contactModal.classList.remove('show-modal');
    if (e.target === loginModal) loginModal.classList.remove('show-modal');
});

// Login vs Register Tab Toggling
tabLogin.addEventListener('click', () => {
    tabLogin.classList.add('active'); tabRegister.classList.remove('active');
    formLogin.classList.remove('hidden'); formRegister.classList.add('hidden');
});
tabRegister.addEventListener('click', () => {
    tabRegister.classList.add('active'); tabLogin.classList.remove('active');
    formRegister.classList.remove('hidden'); formLogin.classList.add('hidden');
});


// ==========================================
// 2. GOOGLE MAPS & FARE ENGINE LOGIC
// ==========================================
let distanceInKm = 0;

function initAutocomplete() {
    const pickupInput = document.getElementById('pickup');
    const dropInput = document.getElementById('drop');
    
    const options = { types: ['geocode'] };
    
    const autocompletePickup = new google.maps.places.Autocomplete(pickupInput, options);
    const autocompleteDrop = new google.maps.places.Autocomplete(dropInput, options);
    
    autocompletePickup.addListener('place_changed', calculateDistanceAndFare);
    autocompleteDrop.addListener('place_changed', calculateDistanceAndFare);
}

function calculateDistanceAndFare() {
    const origin = document.getElementById('pickup').value;
    const destination = document.getElementById('drop').value;
    
    if (!origin || !destination) return; 
    
    const service = new google.maps.DistanceMatrixService();
    service.getDistanceMatrix({
        origins: [origin],
        destinations: [destination],
        travelMode: 'DRIVING',
        unitSystem: google.maps.UnitSystem.METRIC
    }, (response, status) => {
        if (status === 'OK' && response.rows[0].elements[0].status === 'OK') {
            const data = response.rows[0].elements[0];
            
            distanceInKm = data.distance.value / 1000; 
            
            document.getElementById('summary-distance').innerText = data.distance.text;
            document.getElementById('summary-duration').innerText = data.duration.text;
            
            updateFarePrice();
            
            document.getElementById('fare-display-box').classList.remove('hidden');
        }
    });
}

function updateFarePrice() {
    if (distanceInKm === 0) return;
    
    const cabType = document.getElementById('cab-type').value;
    let baseFare = 0;
    let perKmRate = 0;
    
    if (cabType === 'economy') {
        baseFare = 5.00; perKmRate = 1.50;
    } else if (cabType === 'premium') {
        baseFare = 10.00; perKmRate = 2.50;
    } else if (cabType === 'suv') {
        baseFare = 12.00; perKmRate = 3.50;
    }
    
    const calculatedTotal = baseFare + (distanceInKm * perKmRate);
    document.getElementById('summary-total').innerText = '$' + calculatedTotal.toFixed(2);
}

// Recalculate fare immediately if user changes the cab type dropdown
document.getElementById('cab-type').addEventListener('change', updateFarePrice);

// Load initialization parameters safety wrapper
window.addEventListener('load', () => {
    if (typeof google !== 'undefined' && google.maps && google.maps.places) {
        initAutocomplete();
    }
});