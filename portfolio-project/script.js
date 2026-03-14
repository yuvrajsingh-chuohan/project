// Sticky Navbar
window.addEventListener('scroll', () => {
    const navbar = document.querySelector('.navbar');
    navbar.classList.toggle('sticky', window.scrollY > 100);
});

// Mobile Menu Toggle
const menuToggle = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('.nav-links');
const menuIcon = document.querySelector('.menu-toggle i');

menuToggle.addEventListener('click', () => {
    navLinks.classList.toggle('active');
    if(navLinks.classList.contains('active')) {
        menuIcon.classList.remove('fa-bars');
        menuIcon.classList.add('fa-times');
    } else {
        menuIcon.classList.remove('fa-times');
        menuIcon.classList.add('fa-bars');
    }
});

// Close Mobile Menu when clicking a link
const navItems = document.querySelectorAll('.nav-links li a');
navItems.forEach(item => {
    item.addEventListener('click', () => {
        navLinks.classList.remove('active');
        menuIcon.classList.remove('fa-times');
        menuIcon.classList.add('fa-bars');
    });
});

// Scroll Section Active Link
const sections = document.querySelectorAll('section');
const navLinksArray = document.querySelectorAll('.nav-links li a');

window.addEventListener('scroll', () => {
    let current = '';
    
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.clientHeight;
        if(pageYOffset >= (sectionTop - sectionHeight / 3)) {
            current = section.getAttribute('id');
        }
    });

    navLinksArray.forEach(a => {
        a.classList.remove('active');
        if(a.getAttribute('href').includes(current)) {
            a.classList.add('active');
        }
    });
});

// Handle Contact Form Submission
const contactForm = document.getElementById('contactForm');

if (contactForm) {
    contactForm.addEventListener('submit', function(e) {
        e.preventDefault();

        // Get Form Values
        const name = document.getElementById('contactName').value;
        const email = document.getElementById('contactEmail').value;
        const phone = document.getElementById('contactPhone').value;
        const subject = document.getElementById('contactSubject').value;
        const message = document.getElementById('contactMessage').value;

        // Create Message Object
        const messageObj = {
            id: Date.now(),
            name,
            email,
            phone,
            subject,
            message,
            date: new Date().toLocaleDateString()
        };

        // Get existing messages from LocalStorage or initialize empty array
        let messages = JSON.parse(localStorage.getItem('portfolioMessages')) || [];
        
        // Add new message
        messages.push(messageObj);

        // Save back to LocalStorage
        localStorage.setItem('portfolioMessages', JSON.stringify(messages));

        // Show Success Alert
        alert('Thank you, ' + name + '! Your message has been sent successfully.');

        // Reset Form
        contactForm.reset();
    });
}
