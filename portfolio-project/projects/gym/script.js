// Mobile Menu
let menu = document.querySelector('#menu-btn');
let navbar = document.querySelector('.navbar');

menu.onclick = () => {
    menu.classList.toggle('fa-times');
    navbar.classList.toggle('active');
};

window.onscroll = () => {
    menu.classList.remove('fa-times');
    navbar.classList.remove('active');
};

// Default Trainers Data
const defaultTrainers = [
    {
        id: 1,
        name: 'John Doe',
        experience: '5 Years',
        specialization: 'Bodybuilding',
        photo: 'https://images.unsplash.com/photo-1567013127542-490d757e51fc?q=80&w=400&auto=format&fit=crop'
    },
    {
        id: 2,
        name: 'Jane Smith',
        experience: '3 Years',
        specialization: 'CrossFit',
        photo: 'https://images.unsplash.com/photo-1594381898411-846e7d193883?q=80&w=400&auto=format&fit=crop'
    },
    {
        id: 3,
        name: 'Mike Johnson',
        experience: '7 Years',
        specialization: 'Weight Loss',
        photo: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=400&auto=format&fit=crop'
    }
];

// Load Trainers from LocalStorage
function loadTrainers() {
    let trainers = JSON.parse(localStorage.getItem('gymTrainers'));
    
    // If no trainers exist in local storage, use default trainers
    if (!trainers || trainers.length === 0) {
        trainers = defaultTrainers;
        // Optionally save defaults to local storage for admin to edit
        // localStorage.setItem('gymTrainers', JSON.stringify(defaultTrainers));
    }

    const container = document.getElementById('trainers-container');
    container.innerHTML = '';

    trainers.forEach(trainer => {
        container.innerHTML += `
            <div class="box">
                <img src="${trainer.photo}" alt="${trainer.name}">
                <div class="content">
                    <span>${trainer.specialization}</span>
                    <h3>${trainer.name}</h3>
                    <p style="color:#aaa; font-size:1.4rem; margin-top:.5rem;">Exp: ${trainer.experience}</p>
                </div>
            </div>
        `;
    });
}

// Contact Form submission
const gymForm = document.getElementById('gym-contact-form');
if (gymForm) {
    gymForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const name = document.getElementById('gName').value;
        const email = document.getElementById('gEmail').value;
        const phone = document.getElementById('gPhone').value;
        const subject = document.getElementById('gSubject').value;
        const message = document.getElementById('gMessage').value;

        const msgObj = {
            id: Date.now(),
            project: 'Gym',
            name,
            email,
            phone,
            subject,
            message,
            date: new Date().toLocaleDateString()
        };

        let messages = JSON.parse(localStorage.getItem('portfolioMessages')) || [];
        messages.push(msgObj);
        localStorage.setItem('portfolioMessages', JSON.stringify(messages));

        alert('Gym Inquiry sent successfully!');
        gymForm.reset();
    });
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadTrainers();
});
