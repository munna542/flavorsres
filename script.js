let restaurantData = {
    "todayDeals": [],
    "reviews": [],
    "menuCategories": [
        { "id": "appetizers", "name": "Appetizers" },
        { "id": "main-courses", "name": "Main Courses" },
        { "id": "seafood", "name": "Seafood Specialties" },
        { "id": "desserts", "name": "Desserts" },
        { "id": "beverages", "name": "Beverages" }
    ],
    "menuItems": []
};

// Admin pass
const ADMIN_EMAIL = "admin@gmail.com";
const ADMIN_PASSWORD = "admin123";

// App state
let cart = JSON.parse(localStorage.getItem('restaurantCart')) || [];
let currentReviewIndex = 0;
let isLoading = true;
let isAdminLoggedIn = false;
let nextMenuItemId = 100; 

const cartBtn = document.getElementById('cartBtn');
const cartSidebar = document.getElementById('cartSidebar');
const cartOverlay = document.getElementById('cartOverlay');
const closeCart = document.getElementById('closeCart');
const cartItems = document.getElementById('cartItems');
const cartCount = document.getElementById('cartCount');
const cartTotal = document.getElementById('cartTotal');
const checkoutBtn = document.getElementById('checkoutBtn');
const dealsContainer = document.getElementById('dealsContainer');
const reviewsWrapper = document.getElementById('reviewsWrapper');
const prevReviewBtn = document.getElementById('prevReview');
const nextReviewBtn = document.getElementById('nextReview');
const menuCategories = document.getElementById('menuCategories');
const menuItems = document.getElementById('menuItems');
const viewFullMenuBtn = document.getElementById('viewFullMenu');
const fullMenuModal = document.getElementById('fullMenuModal');
const closeModal = document.getElementById('closeModal');
const fullMenuCategories = document.getElementById('fullMenuCategories');
const fullMenuItems = document.getElementById('fullMenuItems');
const menuToggle = document.getElementById('menuToggle');
const navLinks = document.querySelector('.nav-links');

// Admin DOM Elements
const adminLoginBtn = document.getElementById('adminLoginBtn');
const adminModal = document.getElementById('adminModal');
const closeAdminModal = document.getElementById('closeAdminModal');
const adminLoginForm = document.getElementById('adminLoginForm');
const adminEmailInput = document.getElementById('adminEmail');
const adminPasswordInput = document.getElementById('adminPassword');
const adminPanel = document.getElementById('adminPanel');
const logoutBtn = document.getElementById('logoutBtn');
const adminEmailDisplay = document.getElementById('adminEmailDisplay');
const adminMenuItems = document.querySelectorAll('.admin-menu-item');
const adminSections = document.querySelectorAll('.admin-section');

// Admin Dashboard Elements
const totalMenuItemsEl = document.getElementById('totalMenuItems');
const totalDealsEl = document.getElementById('totalDeals');
const totalReviewsEl = document.getElementById('totalReviews');
const cartItemsCountEl = document.getElementById('cartItemsCount');
const addNewMenuItemBtn = document.getElementById('addNewMenuItemBtn');
const refreshDataBtn = document.getElementById('refreshDataBtn');

// Admin Menu Management Elements
const addMenuItemBtn = document.getElementById('addMenuItemBtn');
const menuItemsAdmin = document.getElementById('menuItemsAdmin');
const addMenuItemModal = document.getElementById('addMenuItemModal');
const closeAddMenuModal = document.getElementById('closeAddMenuModal');
const addMenuItemForm = document.getElementById('addMenuItemForm');
const cancelAddMenuItem = document.getElementById('cancelAddMenuItem');
const itemTitleInput = document.getElementById('itemTitle');
const itemDescriptionInput = document.getElementById('itemDescription');
const itemPriceInput = document.getElementById('itemPrice');
const itemCategoryInput = document.getElementById('itemCategory');
const itemImageInput = document.getElementById('itemImage');

// Show loading indicator
function showLoading() {
    if (dealsContainer) {
        dealsContainer.innerHTML = '<div class="loading">Loading today\'s deals...</div>';
    }
    if (reviewsWrapper) {
        reviewsWrapper.innerHTML = '<div class="loading">Loading reviews...</div>';
    }
    if (menuItems) {
        menuItems.innerHTML = '<div class="loading">Loading menu...</div>';
    }
}

// Load data from JSON file
async function loadJSONData() {
    try {
        showLoading();
        const response = await fetch('menu-data.json');
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        restaurantData = data;
        
        // Validate and ensure we have the right amount of data
        validateAndFormatData();
        
        // Find the highest ID in menu items for new items
        if (restaurantData.menuItems && restaurantData.menuItems.length > 0) {
            const maxId = Math.max(...restaurantData.menuItems.map(item => item.id));
            nextMenuItemId = maxId + 1;
        }
        
        // Load today's deals (ensure we have 3 deals)
        loadDeals();
        
        // Load customer reviews (ensure we have 5 reviews)
        loadReviews();
        
        // Load menu categories and items (ensure we have 5 items per category)
        loadMenuCategories();
        loadMenuItems();
        
        // Load full menu categories and items
        loadFullMenuCategories();
        loadFullMenuItems();
        
        // Load admin menu items if admin is logged in
        if (isAdminLoggedIn) {
            loadAdminMenuItems();
            updateAdminStats();
        }
        
        isLoading = false;
        
    } catch (error) {
        console.error('Error loading JSON data:', error);
        showError('Failed to load restaurant data. Please try again later.');
        
        // Load default data as fallback
        loadDefaultData();
    }
}

// Validate and format data to ensure we have the right amounts
function validateAndFormatData() {
    // Ensure we have at least 3 deals
    if (!restaurantData.todayDeals || restaurantData.todayDeals.length < 3) {
        console.warn('Not enough deals in data, using default deals');
        restaurantData.todayDeals = restaurantData.todayDeals || [];
        
        // Add default deals if needed
        const defaultDeals = [
            {
                "id": 1,
                "title": "Grilled Salmon Steak",
                "description": "Fresh Atlantic salmon with lemon butter sauce, served with seasonal vegetables and mashed potatoes.",
                "originalPrice": 24.99,
                "discountedPrice": 19.99,
                "image": "https://images.unsplash.com/photo-1467003909585-2f8a72700288?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
                "badge": "Today's Special"
            },
            {
                "id": 2,
                "title": "Truffle Mushroom Risotto",
                "description": "Creamy Arborio rice with wild mushrooms, black truffle, and Parmesan cheese.",
                "originalPrice": 18.99,
                "discountedPrice": 14.99,
                "image": "https://images.unsplash.com/photo-1476124369491-e7addf5db371?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
                "badge": "Chef's Pick"
            },
            {
                "id": 3,
                "title": "Chocolate Lava Cake",
                "description": "Warm chocolate cake with a molten center, served with vanilla ice cream and fresh berries.",
                "originalPrice": 9.99,
                "discountedPrice": 7.99,
                "image": "https://images.unsplash.com/photo-1624353365286-3f8d62dadadf?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80",
                "badge": "Sweet Deal"
            }
        ];
        
        // Only add default deals if we don't have enough
        while (restaurantData.todayDeals.length < 3) {
            const defaultDeal = defaultDeals[restaurantData.todayDeals.length];
            restaurantData.todayDeals.push(defaultDeal);
        }
    }
    
    // Ensure we have at least 5 reviews
    if (!restaurantData.reviews || restaurantData.reviews.length < 5) {
        console.warn('Not enough reviews in data, using default reviews');
        restaurantData.reviews = restaurantData.reviews || [];
        
        // Add default reviews if needed
        const defaultReviews = [
            {
                "id": 1,
                "text": "Absolutely fantastic dining experience! The food was exquisite, and the service was impeccable. The grilled salmon special was cooked to perfection.",
                "author": "Michael Johnson",
                "role": "Food Critic",
                "rating": 5,
                "avatar": "MJ"
            },
            {
                "id": 2,
                "text": "I've been to many fine dining restaurants, but Flavors truly stands out. The attention to detail in every dish is remarkable. The truffle risotto is a must-try!",
                "author": "Sarah Williams",
                "role": "Regular Customer",
                "rating": 5,
                "avatar": "SW"
            },
            {
                "id": 3,
                "text": "Celebrated our anniversary here and it was perfect. Romantic ambiance, delicious food, and the staff made us feel special. We'll definitely be back!",
                "author": "David & Emma Chen",
                "role": "First-time Visitors",
                "rating": 5,
                "avatar": "DC"
            },
            {
                "id": 4,
                "text": "The chocolate lava cake is the best dessert I've ever had! The entire meal from appetizer to dessert was incredible. Highly recommend this restaurant!",
                "author": "Jessica Parker",
                "role": "Dessert Lover",
                "rating": 5,
                "avatar": "JP"
            },
            {
                "id": 5,
                "text": "The steak was cooked perfectly to my liking, and the wine selection was excellent. Will be returning with friends next week!",
                "author": "Robert Wilson",
                "role": "Regular Customer",
                "rating": 5,
                "avatar": "RW"
            }
        ];
        
        // Only add default reviews if we don't have enough
        while (restaurantData.reviews.length < 5) {
            const defaultReview = defaultReviews[restaurantData.reviews.length];
            restaurantData.reviews.push(defaultReview);
        }
    }
    
    // Ensure we have menu items for each category
    if (!restaurantData.menuItems || restaurantData.menuItems.length < 25) {
        console.warn('Not enough menu items in data, ensuring 5 items per category');
        restaurantData.menuItems = restaurantData.menuItems || [];
        
        // Group existing items by category
        const itemsByCategory = {};
        restaurantData.menuCategories.forEach(category => {
            itemsByCategory[category.id] = restaurantData.menuItems.filter(item => item.category === category.id);
        });
        
        // Default items for each category (5 per category)
        const defaultMenuItems = {
            "appetizers": [
                {
                    "id": 1,
                    "title": "Bruschetta Trio",
                    "description": "Three varieties: classic tomato & basil, mushroom & truffle, and goat cheese & honey.",
                    "price": 12.99,
                    "category": "appetizers",
                    "image": "https://images.unsplash.com/photo-1572695157366-5e585ab2b69f?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80"
                },
                {
                    "id": 2,
                    "title": "Calamari Fritti",
                    "description": "Crispy fried calamari served with lemon aioli and marinara sauce.",
                    "price": 14.99,
                    "category": "appetizers",
                    "image": "https://images.unsplash.com/photo-1563379091339-03246963d9d6?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80"
                },
                {
                    "id": 3,
                    "title": "Caprese Salad",
                    "description": "Fresh mozzarella, tomatoes, and basil with balsamic reduction.",
                    "price": 10.99,
                    "category": "appetizers",
                    "image": "https://images.unsplash.com/photo-1592417817098-8fd3d9eb14a5?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80"
                },
                {
                    "id": 4,
                    "title": "Garlic Shrimp",
                    "description": "Sautéed shrimp in garlic butter sauce with crusty bread.",
                    "price": 16.99,
                    "category": "appetizers",
                    "image": "https://images.unsplash.com/photo-1563379926898-05f4575a45d8?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80"
                },
                {
                    "id": 5,
                    "title": "Stuffed Mushrooms",
                    "description": "Mushrooms stuffed with cheese, herbs, and breadcrumbs.",
                    "price": 11.99,
                    "category": "appetizers",
                    "image": "https://images.unsplash.com/photo-1574484284002-9528244e2c07?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80"
                }
            ],
            "main-courses": [
                {
                    "id": 6,
                    "title": "Filet Mignon",
                    "description": "8oz grass-fed beef tenderloin with red wine reduction, roasted potatoes, and asparagus.",
                    "price": 32.99,
                    "category": "main-courses",
                    "image": "https://images.unsplash.com/photo-1600891964092-4316c288032e?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80"
                },
                {
                    "id": 7,
                    "title": "Herb-Crusted Rack of Lamb",
                    "description": "New Zealand lamb with rosemary garlic crust, mint jus, and seasonal vegetables.",
                    "price": 36.99,
                    "category": "main-courses",
                    "image": "https://images.unsplash.com/photo-1588166524941-3bf61a9c41db?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80"
                },
                {
                    "id": 8,
                    "title": "Chicken Piccata",
                    "description": "Sautéed chicken breast in lemon-caper sauce with pasta.",
                    "price": 22.99,
                    "category": "main-courses",
                    "image": "https://images.unsplash.com/photo-1562967916-eb82221dfb92?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80"
                },
                {
                    "id": 9,
                    "title": "Vegetable Lasagna",
                    "description": "Layers of pasta, seasonal vegetables, and three cheeses.",
                    "price": 18.99,
                    "category": "main-courses",
                    "image": "https://images.unsplash.com/photo-1574894709920-11b28e7367e3?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80"
                },
                {
                    "id": 10,
                    "title": "Pork Tenderloin",
                    "description": "Herb-crusted pork tenderloin with apple compote and mashed sweet potatoes.",
                    "price": 26.99,
                    "category": "main-courses",
                    "image": "https://images.unsplash.com/photo-1546833999-b9f581a1996d?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80"
                }
            ],
            "seafood": [
                {
                    "id": 11,
                    "title": "Lobster Thermidor",
                    "description": "Fresh Maine lobster with creamy mushroom sauce, gratinated with Parmesan cheese.",
                    "price": 42.99,
                    "category": "seafood",
                    "image": "https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80"
                },
                {
                    "id": 12,
                    "title": "Seafood Paella",
                    "description": "Spanish-style rice with shrimp, mussels, clams, calamari, and saffron.",
                    "price": 28.99,
                    "category": "seafood",
                    "image": "https://images.unsplash.com/photo-1559715745-e1b33a271c8f?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80"
                },
                {
                    "id": 13,
                    "title": "Grilled Salmon",
                    "description": "Atlantic salmon with dill sauce, roasted vegetables, and rice pilaf.",
                    "price": 24.99,
                    "category": "seafood",
                    "image": "https://images.unsplash.com/photo-1467003909585-2f8a72700288?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80"
                },
                {
                    "id": 14,
                    "title": "Shrimp Scampi",
                    "description": "Large shrimp sautéed in garlic butter sauce over linguine.",
                    "price": 26.99,
                    "category": "seafood",
                    "image": "https://images.unsplash.com/photo-1625938144745-7e4d6e8b3f7c?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80"
                },
                {
                    "id": 15,
                    "title": "Seafood Platter",
                    "description": "Grilled lobster tail, shrimp, scallops, and fish fillet with lemon butter.",
                    "price": 38.99,
                    "category": "seafood",
                    "image": "https://images.unsplash.com/photo-1551024506-0bccd828d307?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80"
                }
            ],
            "desserts": [
                {
                    "id": 16,
                    "title": "Tiramisu",
                    "description": "Classic Italian dessert with layers of coffee-soaked ladyfingers and mascarpone cream.",
                    "price": 9.99,
                    "category": "desserts",
                    "image": "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80"
                },
                {
                    "id": 17,
                    "title": "Crème Brûlée",
                    "description": "Vanilla bean custard with a caramelized sugar top, served with fresh berries.",
                    "price": 8.99,
                    "category": "desserts",
                    "image": "https://images.unsplash.com/photo-1551024506-0bccd828d307?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80"
                },
                {
                    "id": 18,
                    "title": "Chocolate Lava Cake",
                    "description": "Warm chocolate cake with molten center, vanilla ice cream, and berries.",
                    "price": 10.99,
                    "category": "desserts",
                    "image": "https://images.unsplash.com/photo-1624353365286-3f8d62dadadf?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80"
                },
                {
                    "id": 19,
                    "title": "New York Cheesecake",
                    "description": "Classic cheesecake with graham cracker crust and strawberry sauce.",
                    "price": 9.99,
                    "category": "desserts",
                    "image": "https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80"
                },
                {
                    "id": 20,
                    "title": "Apple Pie",
                    "description": "Homemade apple pie with cinnamon and nutmeg, served warm with vanilla ice cream.",
                    "price": 8.99,
                    "category": "desserts",
                    "image": "https://images.unsplash.com/photo-1562007908-859b4ba9a1a2?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80"
                }
            ],
            "beverages": [
                {
                    "id": 21,
                    "title": "Craft Cocktails",
                    "description": "Our mixologist's special creations using premium spirits and fresh ingredients.",
                    "price": 14.99,
                    "category": "beverages",
                    "image": "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80"
                },
                {
                    "id": 22,
                    "title": "Wine Selection",
                    "description": "Curated selection of red, white, and sparkling wines by the glass.",
                    "price": 12.99,
                    "category": "beverages",
                    "image": "https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80"
                },
                {
                    "id": 23,
                    "title": "Craft Beers",
                    "description": "Selection of local and imported craft beers on tap.",
                    "price": 8.99,
                    "category": "beverages",
                    "image": "https://images.unsplash.com/photo-1572116469696-31de0f17cc34?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80"
                },
                {
                    "id": 24,
                    "title": "Fresh Juices",
                    "description": "Freshly squeezed orange, apple, carrot, and tropical fruit juices.",
                    "price": 6.99,
                    "category": "beverages",
                    "image": "https://images.unsplash.com/photo-1600271886742-f049cd451bba?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80"
                },
                {
                    "id": 25,
                    "title": "Coffee & Tea",
                    "description": "Premium coffee, espresso, cappuccino, and selection of fine teas.",
                    "price": 5.99,
                    "category": "beverages",
                    "image": "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80"
                }
            ]
        };
        
        // Clear existing menu items and rebuild with 5 items per category
        restaurantData.menuItems = [];
        
        // Add 5 items for each category
        restaurantData.menuCategories.forEach(category => {
            const categoryItems = defaultMenuItems[category.id] || [];
            // Take up to 5 items for this category
            const itemsToAdd = categoryItems.slice(0, 5);
            restaurantData.menuItems.push(...itemsToAdd);
        });
    }
}

// Load default data if JSON fails
function loadDefaultData() {
    // Use the validation function to create default data
    validateAndFormatData();
    
    loadDeals();
    loadReviews();
    loadMenuCategories();
    loadMenuItems();
    loadFullMenuCategories();
    loadFullMenuItems();
    
    if (isAdminLoggedIn) {
        loadAdminMenuItems();
        updateAdminStats();
    }
    
    isLoading = false;
}

// Show error message
function showError(message) {
    if (dealsContainer) {
        dealsContainer.innerHTML = `<div class="error">${message}</div>`;
    }
}

// Initialize the app
document.addEventListener('DOMContentLoaded', function() {
    // Check if admin is already logged in
    const adminSession = localStorage.getItem('adminSession');
    if (adminSession === 'true') {
        isAdminLoggedIn = true;
        adminPanel.classList.add('active');
    }
    
    // Update cart display
    updateCartDisplay();
    
    // Load data from JSON file
    loadJSONData();
    
    // Set up event listeners
    setupEventListeners();
    
    // Set up mobile menu toggle
    if (menuToggle) {
        menuToggle.addEventListener('click', function() {
            navLinks.classList.toggle('active');
        });
    }
    
    // Close mobile menu when clicking a link
    document.querySelectorAll('.nav-links a').forEach(link => {
        link.addEventListener('click', function() {
            navLinks.classList.remove('active');
        });
    });
});

// Load today's deals (only show 3 deals)
function loadDeals() {
    if (!dealsContainer) return;
    
    if (!restaurantData.todayDeals || restaurantData.todayDeals.length === 0) {
        dealsContainer.innerHTML = '<div class="no-data">No special deals today.</div>';
        return;
    }
    
    dealsContainer.innerHTML = '';
    
    // Take only the first 3 deals
    const dealsToShow = restaurantData.todayDeals.slice(0, 3);
    
    dealsToShow.forEach(deal => {
        const dealElement = document.createElement('div');
        dealElement.className = 'deal-card';
        dealElement.innerHTML = `
            <div class="deal-image" style="background-image: url('${deal.image}')"></div>
            <div class="deal-content">
                <span class="deal-badge">${deal.badge}</span>
                <h3 class="deal-title">${deal.title}</h3>
                <div class="deal-price">
                    <span class="original-price">$${deal.originalPrice.toFixed(2)}</span>
                    <span class="discounted-price">$${deal.discountedPrice.toFixed(2)}</span>
                </div>
                <p class="deal-description">${deal.description}</p>
                <button class="btn btn-primary add-deal-to-cart" data-id="${deal.id}">Add to Cart</button>
            </div>
        `;
        
        dealsContainer.appendChild(dealElement);
    });
    
    // Add event listeners to deal buttons
    document.querySelectorAll('.add-deal-to-cart').forEach(button => {
        button.addEventListener('click', function() {
            const dealId = parseInt(this.getAttribute('data-id'));
            const deal = restaurantData.todayDeals.find(d => d.id === dealId);
            if (deal) {
                addToCart({
                    id: deal.id,
                    title: deal.title,
                    price: deal.discountedPrice,
                    description: deal.description,
                    image: deal.image,
                    quantity: 1
                });
            }
        });
    });
}

// Load customer reviews (only show 5 reviews)
function loadReviews() {
    if (!reviewsWrapper) return;
    
    if (!restaurantData.reviews || restaurantData.reviews.length === 0) {
        reviewsWrapper.innerHTML = '<div class="no-data">No reviews available.</div>';
        return;
    }
    
    reviewsWrapper.innerHTML = '';
    
    // Take only the first 5 reviews
    const reviewsToShow = restaurantData.reviews.slice(0, 5);
    
    reviewsToShow.forEach((review, index) => {
        const reviewElement = document.createElement('div');
        reviewElement.className = 'review-card';
        reviewElement.innerHTML = `
            <div class="review-content">
                <div class="review-text">${review.text}</div>
                <div class="review-author">
                    <div class="author-avatar">${review.avatar}</div>
                    <div class="author-info">
                        <h4>${review.author}</h4>
                        <p>${review.role}</p>
                    </div>
                </div>
            </div>
        `;
        
        reviewsWrapper.appendChild(reviewElement);
    });
    
    updateReviewPosition();
}

// Navigate reviews
function updateReviewPosition() {
    if (!reviewsWrapper) return;
    
    const totalReviews = Math.min(restaurantData.reviews.length, 5); // Only consider 5 reviews
    let cardsPerView = 3;
    
    if (window.innerWidth <= 992) cardsPerView = 2;
    if (window.innerWidth <= 768) cardsPerView = 1;
    
    // Ensure currentReviewIndex is within bounds
    if (currentReviewIndex >= totalReviews) currentReviewIndex = 0;
    if (currentReviewIndex < 0) currentReviewIndex = totalReviews - cardsPerView;
    
    const translateValue = -(currentReviewIndex * (100 / cardsPerView));
    reviewsWrapper.style.transform = `translateX(${translateValue}%)`;
}

// Load menu categories
function loadMenuCategories() {
    if (!menuCategories) return;
    
    menuCategories.innerHTML = '';
    
    if (!restaurantData.menuCategories || restaurantData.menuCategories.length === 0) {
        return;
    }
    
    // Add "All" category
    const allCategory = document.createElement('button');
    allCategory.className = 'category-btn active';
    allCategory.textContent = 'All';
    allCategory.setAttribute('data-category', 'all');
    allCategory.addEventListener('click', function() {
        document.querySelectorAll('.category-btn').forEach(btn => btn.classList.remove('active'));
        this.classList.add('active');
        filterMenuItems('all');
    });
    menuCategories.appendChild(allCategory);
    
    // Add other categories
    restaurantData.menuCategories.forEach(category => {
        const categoryBtn = document.createElement('button');
        categoryBtn.className = 'category-btn';
        categoryBtn.textContent = category.name;
        categoryBtn.setAttribute('data-category', category.id);
        categoryBtn.addEventListener('click', function() {
            document.querySelectorAll('.category-btn').forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
            filterMenuItems(category.id);
        });
        menuCategories.appendChild(categoryBtn);
    });
}

// Load menu items (show all items initially)
function loadMenuItems() {
    if (!menuItems) return;
    
    if (!restaurantData.menuItems || restaurantData.menuItems.length === 0) {
        menuItems.innerHTML = '<div class="no-data">Menu items coming soon.</div>';
        return;
    }
    
    menuItems.innerHTML = '';
    
    // Show all menu items initially
    restaurantData.menuItems.forEach(item => {
        const menuItem = document.createElement('div');
        menuItem.className = 'menu-item-card';
        menuItem.setAttribute('data-category', item.category);
        menuItem.innerHTML = `
            <div class="menu-item-image" style="background-image: url('${item.image}')"></div>
            <div class="menu-item-content">
                <div class="menu-item-header">
                    <h3 class="menu-item-title">${item.title}</h3>
                    <span class="menu-item-price">$${item.price.toFixed(2)}</span>
                </div>
                <p class="menu-item-description">${item.description}</p>
                <div class="menu-item-actions">
                    <div class="quantity-controls">
                        <button class="quantity-btn decrease" data-id="${item.id}">-</button>
                        <span class="quantity-value" data-id="${item.id}">1</span>
                        <button class="quantity-btn increase" data-id="${item.id}">+</button>
                    </div>
                    <button class="add-to-cart" data-id="${item.id}">Add to Cart</button>
                </div>
            </div>
        `;
        
        menuItems.appendChild(menuItem);
    });
    
    // Add event listeners to quantity buttons and add to cart buttons
    document.querySelectorAll('.quantity-btn').forEach(button => {
        button.addEventListener('click', function() {
            const itemId = parseInt(this.getAttribute('data-id'));
            const isIncrease = this.classList.contains('increase');
            updateQuantity(itemId, isIncrease);
        });
    });
    
    document.querySelectorAll('.add-to-cart').forEach(button => {
        button.addEventListener('click', function() {
            const itemId = parseInt(this.getAttribute('data-id'));
            const item = restaurantData.menuItems.find(item => item.id === itemId);
            const quantityElement = document.querySelector(`.quantity-value[data-id="${itemId}"]`);
            const quantity = parseInt(quantityElement.textContent);
            
            if (item) {
                addToCart({
                    id: item.id,
                    title: item.title,
                    price: item.price,
                    description: item.description,
                    image: item.image,
                    quantity: quantity
                });
                
                // Reset quantity to 1 after adding to cart
                quantityElement.textContent = '1';
            }
        });
    });
}

// Filter menu items by category
function filterMenuItems(categoryId) {
    const allItems = document.querySelectorAll('.menu-item-card');
    
    allItems.forEach(item => {
        if (categoryId === 'all' || item.getAttribute('data-category') === categoryId) {
            item.style.display = 'block';
        } else {
            item.style.display = 'none';
        }
    });
}

// Load full menu categories
function loadFullMenuCategories() {
    if (!fullMenuCategories) return;
    
    fullMenuCategories.innerHTML = '';
    
    if (!restaurantData.menuCategories || restaurantData.menuCategories.length === 0) {
        return;
    }
    
    restaurantData.menuCategories.forEach(category => {
        const categoryElement = document.createElement('div');
        categoryElement.className = 'full-menu-category';
        categoryElement.textContent = category.name;
        categoryElement.setAttribute('data-category', category.id);
        categoryElement.addEventListener('click', function() {
            document.querySelectorAll('.full-menu-category').forEach(cat => cat.classList.remove('active'));
            this.classList.add('active');
            filterFullMenuItems(category.id);
        });
        
        fullMenuCategories.appendChild(categoryElement);
    });
    
    // Set first category as active
    const firstCategory = document.querySelector('.full-menu-category');
    if (firstCategory) firstCategory.classList.add('active');
}

// Load full menu items
function loadFullMenuItems() {
    if (!fullMenuItems) return;
    
    if (!restaurantData.menuItems || restaurantData.menuItems.length === 0) {
        fullMenuItems.innerHTML = '<div class="no-data">Menu items coming soon.</div>';
        return;
    }
    
    fullMenuItems.innerHTML = '';
    
    restaurantData.menuItems.forEach(item => {
        const menuItem = document.createElement('div');
        menuItem.className = 'full-menu-item';
        menuItem.setAttribute('data-category', item.category);
        menuItem.innerHTML = `
            <div class="full-menu-item-info">
                <h3 class="full-menu-item-title">${item.title}</h3>
                <p class="full-menu-item-description">${item.description}</p>
                <span class="full-menu-item-price">$${item.price.toFixed(2)}</span>
            </div>
            <div class="full-menu-item-actions">
                <div class="quantity-controls">
                    <button class="quantity-btn decrease" data-id="${item.id}">-</button>
                    <span class="quantity-value" data-id="${item.id}">1</span>
                    <button class="quantity-btn increase" data-id="${item.id}">+</button>
                </div>
                <button class="add-to-cart" data-id="${item.id}" style="margin-left: 15px;">Add</button>
            </div>
        `;
        
        fullMenuItems.appendChild(menuItem);
    });
    
    // Add event listeners to quantity buttons and add to cart buttons in full menu
    document.querySelectorAll('.full-menu-item .quantity-btn').forEach(button => {
        button.addEventListener('click', function() {
            const itemId = parseInt(this.getAttribute('data-id'));
            const isIncrease = this.classList.contains('increase');
            updateQuantity(itemId, isIncrease, true);
        });
    });
    
    document.querySelectorAll('.full-menu-item .add-to-cart').forEach(button => {
        button.addEventListener('click', function() {
            const itemId = parseInt(this.getAttribute('data-id'));
            const item = restaurantData.menuItems.find(item => item.id === itemId);
            const quantityElement = document.querySelector(`.full-menu-item .quantity-value[data-id="${itemId}"]`);
            const quantity = parseInt(quantityElement.textContent);
            
            if (item) {
                addToCart({
                    id: item.id,
                    title: item.title,
                    price: item.price,
                    description: item.description,
                    image: item.image,
                    quantity: quantity
                });
                
                // Reset quantity to 1 after adding to cart
                quantityElement.textContent = '1';
            }
        });
    });
}

// Filter full menu items by category
function filterFullMenuItems(categoryId) {
    const allItems = document.querySelectorAll('.full-menu-item');
    
    allItems.forEach(item => {
        if (item.getAttribute('data-category') === categoryId) {
            item.style.display = 'flex';
        } else {
            item.style.display = 'none';
        }
    });
}

// Load admin menu items
function loadAdminMenuItems() {
    if (!menuItemsAdmin) return;
    
    if (!restaurantData.menuItems || restaurantData.menuItems.length === 0) {
        menuItemsAdmin.innerHTML = '<div class="no-data">No menu items found. Add your first menu item!</div>';
        return;
    }
    
    menuItemsAdmin.innerHTML = '';
    
    restaurantData.menuItems.forEach(item => {
        const menuItem = document.createElement('div');
        menuItem.className = 'menu-item-admin';
        menuItem.innerHTML = `
            <div class="menu-item-admin-header">
                <h4 class="menu-item-admin-title">${item.title}</h4>
                <span class="menu-item-admin-price">$${item.price.toFixed(2)}</span>
            </div>
            <div class="menu-item-admin-body">
                <p class="menu-item-admin-description">${item.description}</p>
                <span class="menu-item-admin-category">${getCategoryName(item.category)}</span>
            </div>
            <div class="menu-item-admin-footer">
                <button class="btn btn-edit edit-menu-item" data-id="${item.id}">
                    <i class="fas fa-edit"></i> Edit
                </button>
                <button class="btn btn-delete delete-menu-item" data-id="${item.id}">
                    <i class="fas fa-trash"></i> Delete
                </button>
            </div>
        `;
        
        menuItemsAdmin.appendChild(menuItem);
    });
    
    // Add event listeners to edit and delete buttons
    document.querySelectorAll('.edit-menu-item').forEach(button => {
        button.addEventListener('click', function() {
            const itemId = parseInt(this.getAttribute('data-id'));
            editMenuItem(itemId);
        });
    });
    
    document.querySelectorAll('.delete-menu-item').forEach(button => {
        button.addEventListener('click', function() {
            const itemId = parseInt(this.getAttribute('data-id'));
            deleteMenuItem(itemId);
        });
    });
}

// Get category name by ID
function getCategoryName(categoryId) {
    const category = restaurantData.menuCategories.find(cat => cat.id === categoryId);
    return category ? category.name : 'Uncategorized';
}

// Update admin statistics
function updateAdminStats() {
    if (totalMenuItemsEl) {
        totalMenuItemsEl.textContent = restaurantData.menuItems ? restaurantData.menuItems.length : 0;
    }
    
    if (totalDealsEl) {
        totalDealsEl.textContent = restaurantData.todayDeals ? restaurantData.todayDeals.length : 0;
    }
    
    if (totalReviewsEl) {
        totalReviewsEl.textContent = restaurantData.reviews ? restaurantData.reviews.length : 0;
    }
    
    if (cartItemsCountEl) {
        const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
        cartItemsCountEl.textContent = totalItems;
    }
}

// Edit menu item
function editMenuItem(itemId) {
    const item = restaurantData.menuItems.find(item => item.id === itemId);
    if (!item) return;
    
    // Populate form with item data
    itemTitleInput.value = item.title;
    itemDescriptionInput.value = item.description;
    itemPriceInput.value = item.price;
    itemCategoryInput.value = item.category;
    itemImageInput.value = item.image;
    
    // Change form to edit mode
    const formTitle = document.querySelector('#addMenuItemModal .modal-header h2');
    formTitle.textContent = 'Edit Menu Item';
    
    const submitBtn = document.querySelector('#addMenuItemForm button[type="submit"]');
    submitBtn.textContent = 'Update Menu Item';
    
    // Set data attribute for editing
    addMenuItemForm.setAttribute('data-edit-id', itemId);
    
    // Show modal
    addMenuItemModal.classList.add('active');
}

// Delete menu item
function deleteMenuItem(itemId) {
    if (confirm('Are you sure you want to delete this menu item?')) {
        const itemIndex = restaurantData.menuItems.findIndex(item => item.id === itemId);
        if (itemIndex !== -1) {
            restaurantData.menuItems.splice(itemIndex, 1);
            
            // Update JSON data
            updateRestaurantData();
            
            // Reload menu items
            loadMenuItems();
            loadFullMenuItems();
            loadAdminMenuItems();
            updateAdminStats();
            
            showNotification('Menu item deleted successfully!');
        }
    }
}

// Update restaurant data in JSON (simulated)
function updateRestaurantData() {
    // In a real app, this would send data to a server
    // For this demo, we'll just update the local object
    console.log('Restaurant data updated:', restaurantData);
    
    // Simulate saving to localStorage for persistence
    localStorage.setItem('restaurantData', JSON.stringify(restaurantData));
}

// Update quantity for menu items
function updateQuantity(itemId, isIncrease, isFullMenu = false) {
    const selector = isFullMenu 
        ? `.full-menu-item .quantity-value[data-id="${itemId}"]`
        : `.quantity-value[data-id="${itemId}"]`;
    
    const quantityElement = document.querySelector(selector);
    if (!quantityElement) return;
    
    let quantity = parseInt(quantityElement.textContent);
    quantity = isIncrease ? quantity + 1 : Math.max(1, quantity - 1);
    quantityElement.textContent = quantity;
}

// Add item to cart
function addToCart(item) {
    // Check if item already exists in cart
    const existingItemIndex = cart.findIndex(cartItem => cartItem.id === item.id);
    
    if (existingItemIndex !== -1) {
        // Update quantity if item already exists
        cart[existingItemIndex].quantity += item.quantity;
    } else {
        // Add new item to cart
        cart.push(item);
    }
    
    // Update cart in localStorage
    localStorage.setItem('restaurantCart', JSON.stringify(cart));
    
    // Update cart display
    updateCartDisplay();
    
    // Update admin stats if admin is logged in
    if (isAdminLoggedIn) {
        updateAdminStats();
    }
    
    // Show notification
    showNotification(`${item.title} added to cart!`);
}

// Remove item from cart
function removeFromCart(itemId) {
    cart = cart.filter(item => item.id !== itemId);
    
    // Update cart in localStorage
    localStorage.setItem('restaurantCart', JSON.stringify(cart));
    
    // Update cart display
    updateCartDisplay();
    
    // Update admin stats if admin is logged in
    if (isAdminLoggedIn) {
        updateAdminStats();
    }
    
    // Show notification
    showNotification('Item removed from cart');
}

// Update cart display
function updateCartDisplay() {
    // Update cart count
    const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
    cartCount.textContent = totalItems;
    
    // Update cart items
    cartItems.innerHTML = '';
    
    if (cart.length === 0) {
        cartItems.innerHTML = `
            <div class="empty-cart">
                <i class="fas fa-shopping-basket"></i>
                <p>Your cart is empty</p>
            </div>
        `;
    } else {
        cart.forEach(item => {
            const cartItemElement = document.createElement('div');
            cartItemElement.className = 'cart-item';
            cartItemElement.innerHTML = `
                <div class="cart-item-image" style="background-image: url('${item.image}')"></div>
                <div class="cart-item-info">
                    <div class="cart-item-header">
                        <h4 class="cart-item-title">${item.title}</h4>
                        <span class="cart-item-price">$${(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                    <p class="cart-item-description">${item.description.substring(0, 60)}...</p>
                    <div class="cart-item-actions">
                        <div class="quantity-controls">
                            <button class="quantity-btn decrease-cart" data-id="${item.id}">-</button>
                            <span class="quantity-value">${item.quantity}</span>
                            <button class="quantity-btn increase-cart" data-id="${item.id}">+</button>
                        </div>
                        <button class="remove-item" data-id="${item.id}">Remove</button>
                    </div>
                </div>
            `;
            
            cartItems.appendChild(cartItemElement);
        });
        
        // Add event listeners to cart item buttons
        document.querySelectorAll('.decrease-cart').forEach(button => {
            button.addEventListener('click', function() {
                const itemId = parseInt(this.getAttribute('data-id'));
                updateCartQuantity(itemId, false);
            });
        });
        
        document.querySelectorAll('.increase-cart').forEach(button => {
            button.addEventListener('click', function() {
                const itemId = parseInt(this.getAttribute('data-id'));
                updateCartQuantity(itemId, true);
            });
        });
        
        document.querySelectorAll('.remove-item').forEach(button => {
            button.addEventListener('click', function() {
                const itemId = parseInt(this.getAttribute('data-id'));
                removeFromCart(itemId);
            });
        });
    }
    
    // Update cart total
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    cartTotal.textContent = `$${total.toFixed(2)}`;
}

// Update quantity in cart
function updateCartQuantity(itemId, isIncrease) {
    const itemIndex = cart.findIndex(item => item.id === itemId);
    
    if (itemIndex !== -1) {
        if (isIncrease) {
            cart[itemIndex].quantity += 1;
        } else {
            cart[itemIndex].quantity = Math.max(1, cart[itemIndex].quantity - 1);
        }
        
        // Update cart in localStorage
        localStorage.setItem('restaurantCart', JSON.stringify(cart));
        
        // Update cart display
        updateCartDisplay();
        
        // Update admin stats if admin is logged in
        if (isAdminLoggedIn) {
            updateAdminStats();
        }
    }
}

// Show notification
function showNotification(message) {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background-color: var(--primary-color);
        color: white;
        padding: 15px 25px;
        border-radius: 8px;
        box-shadow: var(--shadow);
        z-index: 2001;
        transform: translateX(150%);
        transition: transform 0.3s ease;
    `;
    
    document.body.appendChild(notification);
    
    // Animate in
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 10);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.transform = 'translateX(150%)';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// Admin login
function adminLogin(email, password) {
    if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
        isAdminLoggedIn = true;
        localStorage.setItem('adminSession', 'true');
        adminModal.classList.remove('active');
        adminPanel.classList.add('active');
        adminEmailDisplay.textContent = email;
        
        // Load admin data
        loadAdminMenuItems();
        updateAdminStats();
        
        showNotification('Admin login successful!');
        
        // Switch to admin dashboard
        switchAdminSection('admin-dashboard');
        
        return true;
    } else {
        showNotification('Invalid admin credentials!');
        return false;
    }
}

// Admin logout
function adminLogout() {
    isAdminLoggedIn = false;
    localStorage.removeItem('adminSession');
    adminPanel.classList.remove('active');
    showNotification('Admin logged out successfully!');
}

// Switch admin section
function switchAdminSection(sectionId) {
    // Update menu items
    adminMenuItems.forEach(item => {
        item.classList.remove('active');
        if (item.getAttribute('href') === `#${sectionId}`) {
            item.classList.add('active');
        }
    });
    
    // Update sections
    adminSections.forEach(section => {
        section.classList.remove('active');
        if (section.id === sectionId) {
            section.classList.add('active');
        }
    });
}

// Add new menu item
function addMenuItem(itemData) {
    const newItem = {
        id: nextMenuItemId++,
        title: itemData.title,
        description: itemData.description,
        price: parseFloat(itemData.price),
        category: itemData.category,
        image: itemData.image
    };
    
    // Add to menu items
    restaurantData.menuItems.push(newItem);
    
    // Update JSON data
    updateRestaurantData();
    
    // Reload menu items
    loadMenuItems();
    loadFullMenuItems();
    loadAdminMenuItems();
    updateAdminStats();
    
    // Close modal
    addMenuItemModal.classList.remove('active');
    
    // Reset form
    addMenuItemForm.reset();
    
    showNotification('Menu item added successfully!');
}

// Update existing menu item
function updateMenuItem(itemId, itemData) {
    const itemIndex = restaurantData.menuItems.findIndex(item => item.id === itemId);
    if (itemIndex === -1) return;
    
    // Update item
    restaurantData.menuItems[itemIndex] = {
        id: itemId,
        title: itemData.title,
        description: itemData.description,
        price: parseFloat(itemData.price),
        category: itemData.category,
        image: itemData.image
    };
    
    // Update JSON data
    updateRestaurantData();
    
    // Reload menu items
    loadMenuItems();
    loadFullMenuItems();
    loadAdminMenuItems();
    updateAdminStats();
    
    // Close modal
    addMenuItemModal.classList.remove('active');
    
    // Reset form
    addMenuItemForm.reset();
    
    // Remove edit attribute
    addMenuItemForm.removeAttribute('data-edit-id');
    
    showNotification('Menu item updated successfully!');
}

// Set up event listeners
function setupEventListeners() {
    // Cart open/close
    if (cartBtn) {
        cartBtn.addEventListener('click', () => {
            cartSidebar.classList.add('active');
            cartOverlay.classList.add('active');
        });
    }
    
    if (closeCart) {
        closeCart.addEventListener('click', () => {
            cartSidebar.classList.remove('active');
            cartOverlay.classList.remove('active');
        });
    }
    
    if (cartOverlay) {
        cartOverlay.addEventListener('click', () => {
            cartSidebar.classList.remove('active');
            cartOverlay.classList.remove('active');
        });
    }
    
    // Checkout button
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', () => {
            if (cart.length === 0) {
                showNotification('Your cart is empty!');
                return;
            }
            
            showNotification('Thank you for your order! Our team will prepare your food.');
            cart = [];
            localStorage.setItem('restaurantCart', JSON.stringify(cart));
            updateCartDisplay();
            cartSidebar.classList.remove('active');
            cartOverlay.classList.remove('active');
            
            // Update admin stats if admin is logged in
            if (isAdminLoggedIn) {
                updateAdminStats();
            }
        });
    }
    
    // Review navigation
    if (prevReviewBtn) {
        prevReviewBtn.addEventListener('click', () => {
            const totalReviews = Math.min(restaurantData.reviews.length, 5);
            let cardsPerView = 3;
            
            if (window.innerWidth <= 992) cardsPerView = 2;
            if (window.innerWidth <= 768) cardsPerView = 1;
            
            currentReviewIndex = Math.max(0, currentReviewIndex - cardsPerView);
            updateReviewPosition();
        });
    }
    
    if (nextReviewBtn) {
        nextReviewBtn.addEventListener('click', () => {
            const totalReviews = Math.min(restaurantData.reviews.length, 5);
            let cardsPerView = 3;
            
            if (window.innerWidth <= 992) cardsPerView = 2;
            if (window.innerWidth <= 768) cardsPerView = 1;
            
            if (currentReviewIndex + cardsPerView < totalReviews) {
                currentReviewIndex += cardsPerView;
            } else {
                currentReviewIndex = 0;
            }
            
            updateReviewPosition();
        });
    }
    
    // View full menu button
    if (viewFullMenuBtn) {
        viewFullMenuBtn.addEventListener('click', () => {
            fullMenuModal.classList.add('active');
        });
    }
    
    // Close full menu modal
    if (closeModal) {
        closeModal.addEventListener('click', () => {
            fullMenuModal.classList.remove('active');
        });
    }
    
    // Close modal when clicking outside
    if (fullMenuModal) {
        fullMenuModal.addEventListener('click', (e) => {
            if (e.target === fullMenuModal) {
                fullMenuModal.classList.remove('active');
            }
        });
    }
    
    // Admin login button
    if (adminLoginBtn) {
        adminLoginBtn.addEventListener('click', (e) => {
            e.preventDefault();
            adminModal.classList.add('active');
        });
    }
    
    // Close admin modal
    if (closeAdminModal) {
        closeAdminModal.addEventListener('click', () => {
            adminModal.classList.remove('active');
        });
    }
    
    // Close admin modal when clicking outside
    if (adminModal) {
        adminModal.addEventListener('click', (e) => {
            if (e.target === adminModal) {
                adminModal.classList.remove('active');
            }
        });
    }
    
    // Admin login form
    if (adminLoginForm) {
        adminLoginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = adminEmailInput.value;
            const password = adminPasswordInput.value;
            adminLogin(email, password);
        });
    }
    
    // Admin logout
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            adminLogout();
        });
    }
    
    // Admin menu navigation
    adminMenuItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const sectionId = item.getAttribute('href').substring(1);
            switchAdminSection(sectionId);
        });
    });
    
    // Add new menu item button (dashboard)
    if (addNewMenuItemBtn) {
        addNewMenuItemBtn.addEventListener('click', () => {
            switchAdminSection('admin-menu');
            setTimeout(() => {
                addMenuItemModal.classList.add('active');
            }, 100);
        });
    }
    
    // Refresh data button
    if (refreshDataBtn) {
        refreshDataBtn.addEventListener('click', () => {
            loadJSONData();
            showNotification('Data refreshed successfully!');
        });
    }
    
    // Add menu item button (menu section)
    if (addMenuItemBtn) {
        addMenuItemBtn.addEventListener('click', () => {
            // Reset form to add mode
            const formTitle = document.querySelector('#addMenuItemModal .modal-header h2');
            formTitle.textContent = 'Add New Menu Item';
            
            const submitBtn = document.querySelector('#addMenuItemForm button[type="submit"]');
            submitBtn.textContent = 'Add Menu Item';
            
            // Remove edit attribute if exists
            addMenuItemForm.removeAttribute('data-edit-id');
            
            // Clear form
            addMenuItemForm.reset();
            
            // Show modal
            addMenuItemModal.classList.add('active');
        });
    }
    
    // Close add menu item modal
    if (closeAddMenuModal) {
        closeAddMenuModal.addEventListener('click', () => {
            addMenuItemModal.classList.remove('active');
            addMenuItemForm.reset();
            addMenuItemForm.removeAttribute('data-edit-id');
        });
    }
    
    // Cancel add menu item
    if (cancelAddMenuItem) {
        cancelAddMenuItem.addEventListener('click', () => {
            addMenuItemModal.classList.remove('active');
            addMenuItemForm.reset();
            addMenuItemForm.removeAttribute('data-edit-id');
        });
    }
    
    // Close add menu item modal when clicking outside
    if (addMenuItemModal) {
        addMenuItemModal.addEventListener('click', (e) => {
            if (e.target === addMenuItemModal) {
                addMenuItemModal.classList.remove('active');
                addMenuItemForm.reset();
                addMenuItemForm.removeAttribute('data-edit-id');
            }
        });
    }
    
    // Add menu item form submission
    if (addMenuItemForm) {
        addMenuItemForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const itemData = {
                title: itemTitleInput.value,
                description: itemDescriptionInput.value,
                price: itemPriceInput.value,
                category: itemCategoryInput.value,
                image: itemImageInput.value
            };
            
            // Check if we're editing or adding
            const editId = addMenuItemForm.getAttribute('data-edit-id');
            if (editId) {
                updateMenuItem(parseInt(editId), itemData);
            } else {
                addMenuItem(itemData);
            }
        });
    }
    
    // Handle window resize for reviews
    window.addEventListener('resize', updateReviewPosition);
}