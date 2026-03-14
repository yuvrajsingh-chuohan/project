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

// Default Menu Data
const defaultMenu = [
    {
        id: 1,
        name: 'Gourmet Burger',
        price: '15.99',
        category: 'Fast Food',
        image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?q=80&w=400&auto=format&fit=crop'
    },
    {
        id: 2,
        name: 'Spicy Pasta',
        price: '18.50',
        category: 'Main Course',
        image: 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?q=80&w=400&auto=format&fit=crop'
    },
    {
        id: 3,
        name: 'Fresh Salad',
        price: '12.00',
        category: 'Starters',
        image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?q=80&w=400&auto=format&fit=crop'
    },
    {
        id: 4,
        name: 'Chocolate Cake',
        price: '9.99',
        category: 'Dessert',
        image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?q=80&w=400&auto=format&fit=crop'
    }
];

// Load Menu from LocalStorage
function loadMenu() {
    let menuItems = JSON.parse(localStorage.getItem('restaurantMenu'));
    
    if (!menuItems || menuItems.length === 0) {
        menuItems = defaultMenu;
    }

    const container = document.getElementById('menu-container');
    container.innerHTML = '';

    menuItems.forEach(item => {
        container.innerHTML += `
            <div class="box">
                <img src="${item.image}" alt="${item.name}">
                <h3>${item.name}</h3>
                <p style="color:#666; font-size:1.4rem; padding: 0.5rem 0;">${item.category}</p>
                <div class="stars">
                    <i class="fas fa-star"></i>
                    <i class="fas fa-star"></i>
                    <i class="fas fa-star"></i>
                    <i class="fas fa-star"></i>
                    <i class="fas fa-star-half-alt"></i>
                </div>
                <span>$${item.price}</span>
                <a href="#reservation" class="btn">Order Now</a>
            </div>
        `;
    });
}

// Contact/Reservation Form submission
const restaurantForm = document.getElementById('restaurant-form');
if (restaurantForm) {
    restaurantForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const name = document.getElementById('rName').value;
        const phone = document.getElementById('rPhone').value;
        const email = document.getElementById('rEmail').value; 
        const subject = document.getElementById('rSubject').value;
        const details = document.getElementById('rDetails').value;
        const message = document.getElementById('rMessage').value;

        const msgObj = {
            id: Date.now(),
            project: 'Restaurant',
            name,
            email, // Email might not be active in this specific form, substitute with phone mainly
            phone,
            subject: `${subject} (${details})`,
            message,
            date: new Date().toLocaleDateString()
        };

        let messages = JSON.parse(localStorage.getItem('portfolioMessages')) || [];
        messages.push(msgObj);
        localStorage.setItem('portfolioMessages', JSON.stringify(messages));

        alert('Reservation / Order placed successfully! We will contact you soon.');
        restaurantForm.reset();
    });
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadMenu();
});
