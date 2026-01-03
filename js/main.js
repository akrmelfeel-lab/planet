 
      // app.js - Main JavaScript for COSMOS Space Dashboard
      
      // Configuration
      const API_KEYS = {
        NASA_APOD: 'DEMO_KEY', // Replace with your NASA API key
        SPACEX: 'https://api.spacexdata.com/v4/launches/upcoming'
      };
      
      // State
      let currentPlanet = 'earth';
      let currentSection = 'today-in-space';
      let favoritePlanets = JSON.parse(localStorage.getItem('favoritePlanets')) || [];
      
      // Initialize the application
      document.addEventListener('DOMContentLoaded', function() {
        // Initialize sidebar toggle
        initSidebar();
        
        // Initialize navigation
        initNavigation();
        
        // Initialize APOD section
        initAPOD();
        
        // Initialize Launches section
        initLaunches();
        
        // Initialize Planets section
        initPlanets();
        
        // Set today's date as max for APOD date picker
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('apod-date-input').max = today;
        document.getElementById('apod-date-input').value = today;
        
        // Update live counters
        updateLiveCounters();
      });
      
      // Sidebar functionality
      function initSidebar() {
        const sidebarToggle = document.getElementById('sidebar-toggle');
        const sidebar = document.getElementById('sidebar');
        
        if (sidebarToggle) {
          sidebarToggle.addEventListener('click', function() {
            sidebar.classList.toggle('sidebar-mobile-hidden');
          });
        }
        
        // Close sidebar when clicking outside on mobile
        document.addEventListener('click', function(event) {
          if (window.innerWidth < 1024) {
            if (!sidebar.contains(event.target) && 
                !sidebarToggle.contains(event.target) && 
                !sidebar.classList.contains('sidebar-mobile-hidden')) {
              sidebar.classList.add('sidebar-mobile-hidden');
            }
          }
        });
      }
      
      // Navigation between sections
      function initNavigation() {
        const navLinks = document.querySelectorAll('.nav-link');
        const appSections = document.querySelectorAll('.app-section');
        
        navLinks.forEach(link => {
          link.addEventListener('click', function(e) {
            e.preventDefault();
            
            // Get target section
            const targetSection = this.getAttribute('data-section');
            
            // Update active nav link
            navLinks.forEach(l => {
              l.classList.remove('bg-blue-500/10', 'text-blue-400');
              l.classList.add('text-slate-300', 'hover:bg-slate-800');
            });
            
            this.classList.remove('text-slate-300', 'hover:bg-slate-800');
            this.classList.add('bg-blue-500/10', 'text-blue-400');
            
            // Show target section, hide others
            appSections.forEach(section => {
              if (section.getAttribute('data-section') === targetSection) {
                section.classList.remove('hidden');
                currentSection = targetSection;
                
                // Update header title based on section
                updateHeaderTitle(targetSection);
              } else {
                section.classList.add('hidden');
              }
            });
            
            // Close sidebar on mobile after navigation
            if (window.innerWidth < 1024) {
              document.getElementById('sidebar').classList.add('sidebar-mobile-hidden');
            }
          });
        });
      }
      
      // Update header title based on current section
      function updateHeaderTitle(section) {
        const headerTitle = document.querySelector('#header h2');
        const headerSubtitle = document.querySelector('#header p');
        
        switch(section) {
          case 'today-in-space':
            headerTitle.textContent = 'Space Explorer Dashboard';
            headerSubtitle.textContent = 'Real-time space data from NASA & SpaceDevs';
            break;
          case 'launches':
            headerTitle.textContent = 'Launch Tracker';
            headerSubtitle.textContent = 'Real-time tracking of upcoming space missions';
            break;
          case 'planets':
            headerTitle.textContent = 'Solar System Explorer';
            headerSubtitle.textContent = 'Discover planets, moons, and celestial bodies';
            break;
        }
      }
      
      // APOD (Astronomy Picture of the Day) functionality
      function initAPOD() {
        const loadDateBtn = document.getElementById('load-date-btn');
        const todayApodBtn = document.getElementById('today-apod-btn');
        const dateInput = document.getElementById('apod-date-input');
        const viewFullBtn = document.getElementById('view-full-btn');
        
        // Load today's APOD on page load
        loadAPOD();
        
        // Load APOD for selected date
        loadDateBtn.addEventListener('click', function() {
          const selectedDate = dateInput.value;
          if (selectedDate) {
            loadAPOD(selectedDate);
          }
        });
        
        // Load today's APOD
        todayApodBtn.addEventListener('click', function() {
          const today = new Date().toISOString().split('T')[0];
          dateInput.value = today;
          loadAPOD();
        });
        
        // Listen for Enter key on date input
        dateInput.addEventListener('keyup', function(event) {
          if (event.key === 'Enter') {
            loadDateBtn.click();
          }
        });
        
        // View full resolution button
        viewFullBtn.addEventListener('click', function() {
          const imageUrl = document.getElementById('apod-image').src;
          if (imageUrl) {
            window.open(imageUrl, '_blank');
          }
        });
      }
      
      // Fetch and display APOD
      async function loadAPOD(date = null) {
        const loadingEl = document.getElementById('apod-loading');
        const imageEl = document.getElementById('apod-image');
        const titleEl = document.getElementById('apod-title');
        const dateEls = document.querySelectorAll('#apod-date, #apod-date-detail, #apod-date-info');
        const explanationEl = document.getElementById('apod-explanation');
        const copyrightEl = document.getElementById('apod-copyright');
        const mediaTypeEl = document.getElementById('apod-media-type');
        
        // Show loading state
        loadingEl.classList.remove('hidden');
        imageEl.classList.add('hidden');
        
        try {
          // Build URL
          let url = `https://api.nasa.gov/planetary/apod?api_key=${API_KEYS.NASA_APOD}`;
          if (date) {
            url += `&date=${date}`;
          }
          
          // Fetch APOD data
          const response = await fetch(url);
          const data = await response.json();
          
          // Display data
          if (data.media_type === 'image') {
            imageEl.src = data.url;
            imageEl.alt = data.title;
            imageEl.classList.remove('hidden');
            loadingEl.classList.add('hidden');
            
            // Add click handler for full resolution view
            imageEl.addEventListener('click', function() {
              window.open(data.hdurl || data.url, '_blank');
            });
          } else {
            // Handle video or other media types
            imageEl.classList.add('hidden');
            loadingEl.innerHTML = `
              <i class="fas fa-video text-4xl text-purple-400 mb-4"></i>
              <p class="text-slate-400">Today's APOD is a video</p>
              <a href="${data.url}" target="_blank" class="text-blue-400 hover:text-blue-300 underline mt-2 inline-block">
                Watch Video
              </a>
            `;
          }
          
          titleEl.textContent = data.title;
          dateEls.forEach(el => {
            if (el.id === 'apod-date') {
              el.innerHTML = `Astronomy Picture of the Day - ${formatDate(data.date)}`;
            } else {
              el.innerHTML = `<i class="far fa-calendar mr-2"></i>${formatDate(data.date)}`;
            }
          });
          
          explanationEl.textContent = data.explanation;
          mediaTypeEl.textContent = data.media_type.charAt(0).toUpperCase() + data.media_type.slice(1);
          
          // Handle copyright
          if (data.copyright) {
            copyrightEl.textContent = `Copyright: ${data.copyright}`;
            copyrightEl.classList.remove('hidden');
          } else {
            copyrightEl.classList.add('hidden');
          }
          
        } catch (error) {
          console.error('Error loading APOD:', error);
          loadingEl.innerHTML = `
            <i class="fas fa-exclamation-triangle text-4xl text-red-400 mb-4"></i>
            <p class="text-slate-400">Failed to load today's image</p>
            <p class="text-slate-500 text-sm mt-2">Please try again later</p>
            <button onclick="loadAPOD()" class="mt-4 px-4 py-2 bg-blue-500 rounded-lg hover:bg-blue-600 transition-colors">
              Retry
            </button>
          `;
        }
      }
      
      // Launches functionality
      async function initLaunches() {
        try {
          // Fetch upcoming launches
          const response = await fetch('https://api.spacexdata.com/v4/launches/upcoming');
          const launches = await response.json();
          
          // Sort by date (soonest first)
          launches.sort((a, b) => new Date(a.date_utc) - new Date(b.date_utc));
          
          // Update launches count
          updateLaunchesCount(launches.length);
          
          // Display featured launch (first upcoming)
          if (launches.length > 0) {
            displayFeaturedLaunch(launches[0]);
          }
          
          // Display all launches grid
          displayLaunchesGrid(launches.slice(0, 6)); // Take first 6 launches
          
        } catch (error) {
          console.error('Error loading launches:', error);
          displayLaunchError();
        }
      }
      
      // Display featured launch
      function displayFeaturedLaunch(launch) {
        const featuredContainer = document.getElementById('featured-launch');
        
        // Format date
        const launchDate = new Date(launch.date_utc);
        const formattedDate = launchDate.toLocaleDateString('en-US', {
          weekday: 'long',
          year: 'numeric',
          month: 'long',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        });
        
        // Get launch status
        const status = launch.upcoming ? 'Upcoming' : 'TBD';
        const statusColor = launch.upcoming ? 'bg-blue-500' : 'bg-yellow-500';
        
        featuredContainer.innerHTML = `
          <div class="bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 rounded-2xl overflow-hidden hover-lift transition-all">
            <div class="p-6 md:p-8">
              <div class="flex flex-col lg:flex-row lg:items-center gap-6">
                <div class="flex-1">
                  <div class="flex items-center justify-between mb-4">
                    <span class="${statusColor} text-white text-xs font-semibold px-3 py-1 rounded-full">
                      ${status}
                    </span>
                    <span class="text-slate-400 text-sm">
                      <i class="far fa-clock mr-1"></i>
                      ${formattedDate}
                    </span>
                  </div>
                  
                  <h3 class="text-xl md:text-2xl font-bold mb-3">${launch.name}</h3>
                  <p class="text-slate-300 mb-4">${launch.details || 'Launch details to be announced.'}</p>
                  
                  <div class="flex flex-wrap gap-4 mb-6">
                    <div class="flex items-center">
                      <div class="w-10 h-10 bg-slate-700 rounded-lg flex items-center justify-center mr-3">
                        <i class="fas fa-rocket text-blue-400"></i>
                      </div>
                      <div>
                        <p class="text-xs text-slate-400">Rocket</p>
                        <p class="font-semibold">${launch.rocket || 'TBD'}</p>
                      </div>
                    </div>
                    
                    <div class="flex items-center">
                      <div class="w-10 h-10 bg-slate-700 rounded-lg flex items-center justify-center mr-3">
                        <i class="fas fa-satellite text-purple-400"></i>
                      </div>
                      <div>
                        <p class="text-xs text-slate-400">Payload</p>
                        <p class="font-semibold">${launch.payloads?.length || '0'} payload(s)</p>
                      </div>
                    </div>
                    
                    <div class="flex items-center">
                      <div class="w-10 h-10 bg-slate-700 rounded-lg flex items-center justify-center mr-3">
                        <i class="fas fa-map-marker-alt text-green-400"></i>
                      </div>
                      <div>
                        <p class="text-xs text-slate-400">Launch Site</p>
                        <p class="font-semibold">${launch.launchpad || 'TBD'}</p>
                      </div>
                    </div>
                  </div>
                  
                  <button class="px-5 py-2.5 bg-blue-500 rounded-lg hover:bg-blue-600 transition-colors font-semibold">
                    <i class="fas fa-eye mr-2"></i>View Details
                  </button>
                </div>
                
                <div class="lg:w-1/3">
                  <div class="bg-slate-900 rounded-xl p-4">
                    <h4 class="font-semibold mb-3 flex items-center">
                      <i class="fas fa-info-circle text-blue-400 mr-2"></i>
                      Mission Overview
                    </h4>
                    <div class="space-y-3">
                      <div class="flex justify-between items-center">
                        <span class="text-slate-400">Mission Type</span>
                        <span class="font-semibold">${launch.flight_number ? `Flight ${launch.flight_number}` : 'TBD'}</span>
                      </div>
                      <div class="flex justify-between items-center">
                        <span class="text-slate-400">Success Probability</span>
                        <span class="font-semibold">${launch.success !== undefined ? `${launch.success ? 'High' : 'Low'}` : 'TBD'}</span>
                      </div>
                      <div class="flex justify-between items-center">
                        <span class="text-slate-400">Window</span>
                        <span class="font-semibold">${launch.date_precision || 'TBD'}</span>
                      </div>
                      <div class="flex justify-between items-center">
                        <span class="text-slate-400">Crew</span>
                        <span class="font-semibold">${launch.crew?.length > 0 ? `${launch.crew.length} astronauts` : 'None'}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        `;
      }
      
      // Display launches grid
      function displayLaunchesGrid(launches) {
        const gridContainer = document.getElementById('launches-grid');
        
        if (launches.length === 0) {
          gridContainer.innerHTML = `
            <div class="col-span-3 text-center py-12">
              <i class="fas fa-inbox text-4xl text-slate-600 mb-4"></i>
              <p class="text-slate-400">No upcoming launches found</p>
            </div>
          `;
          return;
        }
        
        gridContainer.innerHTML = launches.map(launch => {
          const launchDate = new Date(launch.date_utc);
          const formattedDate = launchDate.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
          });
          
          return `
            <div class="bg-slate-800/50 border border-slate-700 rounded-xl overflow-hidden hover:border-slate-600 transition-colors hover-lift">
              <div class="p-5">
                <div class="flex justify-between items-start mb-4">
                  <span class="bg-blue-500/20 text-blue-400 text-xs font-semibold px-3 py-1 rounded-full">
                    ${launch.upcoming ? 'Upcoming' : 'TBD'}
                  </span>
                  <span class="text-slate-400 text-sm">${formattedDate}</span>
                </div>
                
                <h4 class="font-bold text-lg mb-2">${launch.name}</h4>
                <p class="text-slate-300 text-sm mb-4 line-clamp-2">
                  ${launch.details?.substring(0, 100) || 'No details available.'}...
                </p>
                
                <div class="flex items-center justify-between">
                  <div class="flex items-center">
                    <i class="fas fa-rocket text-slate-400 mr-2 text-sm"></i>
                    <span class="text-slate-400 text-sm">${launch.rocket || 'TBD'}</span>
                  </div>
                  <button class="text-blue-400 hover:text-blue-300 text-sm font-semibold">
                    Details <i class="fas fa-arrow-right ml-1"></i>
                  </button>
                </div>
              </div>
            </div>
          `;
        }).join('');
      }
      
      // Display launch error state
      function displayLaunchError() {
        const featuredContainer = document.getElementById('featured-launch');
        const gridContainer = document.getElementById('launches-grid');
        
        featuredContainer.innerHTML = `
          <div class="bg-gradient-to-br from-slate-800 to-slate-900 border border-red-900/30 rounded-2xl p-8 text-center">
            <i class="fas fa-exclamation-triangle text-4xl text-red-400 mb-4"></i>
            <h3 class="text-xl font-bold mb-2">Failed to load launch data</h3>
            <p class="text-slate-400 mb-4">Please check your connection and try again</p>
            <button onclick="initLaunches()" class="px-5 py-2.5 bg-blue-500 rounded-lg hover:bg-blue-600 transition-colors font-semibold">
              <i class="fas fa-redo mr-2"></i>Retry
            </button>
          </div>
        `;
        
        gridContainer.innerHTML = `
          <div class="col-span-3 text-center py-12">
            <i class="fas fa-exclamation-triangle text-4xl text-red-400 mb-4"></i>
            <p class="text-slate-400">Failed to load launch data</p>
            <p class="text-slate-500 text-sm mt-2">Please check your connection and try again</p>
          </div>
        `;
      }
      
      // Planets functionality
      function initPlanets() {
        // Planet data
        const planets = [
          {
            id: 'mercury',
            name: 'Mercury',
            description: 'Mercury is the smallest and innermost planet in the Solar System. Its orbit around the Sun takes 87.97 Earth days, the shortest of all the planets in the Solar System.',
            distance: '57.9M km',
            radius: '2,440 km',
            mass: '3.30 × 10²³ kg',
            density: '5.43 g/cm³',
            orbitalPeriod: '88 days',
            rotation: '59 days',
            moons: '0',
            gravity: '3.7 m/s²',
            discoverer: 'Known since antiquity',
            discoveryDate: 'Ancient',
            bodyType: 'Terrestrial',
            perihelion: '46.0M km',
            aphelion: '69.8M km',
            eccentricity: '0.2056',
            inclination: '7.00°',
            axialTilt: '0.034°',
            temp: '167°C',
            escape: '4.3 km/s',
            volume: '6.083 × 10¹⁰ km³',
            facts: [
              'Closest planet to the Sun',
              'Has the most extreme temperature variations',
              'Surface resembles the Moon with many craters',
              'Has a very thin exosphere'
            ],
            image: 'https://images.unsplash.com/photo-1614313913007-2b4ae8ce32d6?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80'
          },
          {
            id: 'venus',
            name: 'Venus',
            description: 'Venus is the second planet from the Sun. It is named after the Roman goddess of love and beauty. Venus orbits the Sun every 224.7 Earth days.',
            distance: '108.2M km',
            radius: '6,052 km',
            mass: '4.87 × 10²⁴ kg',
            density: '5.24 g/cm³',
            orbitalPeriod: '225 days',
            rotation: '243 days',
            moons: '0',
            gravity: '8.9 m/s²',
            discoverer: 'Known since antiquity',
            discoveryDate: 'Ancient',
            bodyType: 'Terrestrial',
            perihelion: '107.5M km',
            aphelion: '108.9M km',
            eccentricity: '0.0068',
            inclination: '3.39°',
            axialTilt: '177.36°',
            temp: '464°C',
            escape: '10.4 km/s',
            volume: '9.2843 × 10¹¹ km³',
            facts: [
              'Hottest planet in our solar system',
              'Rotates backwards compared to other planets',
              'Has a thick, toxic atmosphere',
              'Often called Earth\'s sister planet'
            ],
            image: 'https://images.unsplash.com/photo-1614313913007-2b4ae8ce32d6?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80'
          },
          {
            id: 'earth',
            name: 'Earth',
            description: 'Earth is the third planet from the Sun and the only astronomical object known to harbor life. About 29% of Earth\'s surface is land consisting of continents and islands.',
            distance: '149.6M km',
            radius: '6,371 km',
            mass: '5.97 × 10²⁴ kg',
            density: '5.51 g/cm³',
            orbitalPeriod: '365.25 days',
            rotation: '24 hours',
            moons: '1',
            gravity: '9.8 m/s²',
            discoverer: 'Known since antiquity',
            discoveryDate: 'Ancient',
            bodyType: 'Terrestrial',
            perihelion: '147.1M km',
            aphelion: '152.1M km',
            eccentricity: '0.0167',
            inclination: '0.00°',
            axialTilt: '23.44°',
            temp: '15°C',
            escape: '11.2 km/s',
            volume: '1.08321 × 10¹² km³',
            facts: [
              'Only known planet with liquid water',
              'Atmosphere contains 78% nitrogen',
              'Magnetic field protects from solar wind',
              'Formed 4.54 billion years ago'
            ],
            image: 'https://images.unsplash.com/photo-1614730321146-b6fa6a46bcb4?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80'
          },
          {
            id: 'mars',
            name: 'Mars',
            description: 'Mars is the fourth planet from the Sun and the second-smallest planet in the Solar System after Mercury. In English, Mars carries the name of the Roman god of war.',
            distance: '227.9M km',
            radius: '3,390 km',
            mass: '6.42 × 10²³ kg',
            density: '3.93 g/cm³',
            orbitalPeriod: '687 days',
            rotation: '24.6 hours',
            moons: '2',
            gravity: '3.7 m/s²',
            discoverer: 'Known since antiquity',
            discoveryDate: 'Ancient',
            bodyType: 'Terrestrial',
            perihelion: '206.7M km',
            aphelion: '249.2M km',
            eccentricity: '0.0934',
            inclination: '1.85°',
            axialTilt: '25.19°',
            temp: '-65°C',
            escape: '5.0 km/s',
            volume: '1.6318 × 10¹¹ km³',
            facts: [
              'Known as the Red Planet',
              'Home to the largest volcano in the solar system',
              'Has polar ice caps',
              'May have had liquid water in the past'
            ],
            image: 'https://images.unsplash.com/photo-1614728894747-a83421e2b9c9?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80'
          },
          {
            id: 'jupiter',
            name: 'Jupiter',
            description: 'Jupiter is the fifth planet from the Sun and the largest in the Solar System. It is a gas giant with a mass one-thousandth that of the Sun, but two-and-a-half times that of all the other planets in the Solar System combined.',
            distance: '778.5M km',
            radius: '69,911 km',
            mass: '1.90 × 10²⁷ kg',
            density: '1.33 g/cm³',
            orbitalPeriod: '12 years',
            rotation: '9.9 hours',
            moons: '79',
            gravity: '24.8 m/s²',
            discoverer: 'Known since antiquity',
            discoveryDate: 'Ancient',
            bodyType: 'Gas Giant',
            perihelion: '740.6M km',
            aphelion: '816.4M km',
            eccentricity: '0.0489',
            inclination: '1.30°',
            axialTilt: '3.13°',
            temp: '-110°C',
            escape: '59.5 km/s',
            volume: '1.4313 × 10¹⁵ km³',
            facts: [
              'Largest planet in our solar system',
              'Has a famous storm called the Great Red Spot',
              'Has at least 79 moons',
              'Has faint rings around it'
            ],
            image: 'https://images.unsplash.com/photo-1630841539298-6d2bfc8dbfc1?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80'
          },
          {
            id: 'saturn',
            name: 'Saturn',
            description: 'Saturn is the sixth planet from the Sun and the second-largest in the Solar System, after Jupiter. It is a gas giant with an average radius about nine times that of Earth.',
            distance: '1.4B km',
            radius: '58,232 km',
            mass: '5.68 × 10²⁶ kg',
            density: '0.69 g/cm³',
            orbitalPeriod: '29 years',
            rotation: '10.7 hours',
            moons: '82',
            gravity: '10.4 m/s²',
            discoverer: 'Known since antiquity',
            discoveryDate: 'Ancient',
            bodyType: 'Gas Giant',
            perihelion: '1.35B km',
            aphelion: '1.51B km',
            eccentricity: '0.0565',
            inclination: '2.49°',
            axialTilt: '26.73°',
            temp: '-140°C',
            escape: '35.5 km/s',
            volume: '8.2713 × 10¹⁴ km³',
            facts: [
              'Famous for its spectacular rings',
              'Least dense planet in the solar system',
              'Has at least 82 moons',
              'Wind speeds can reach 1,800 km/h'
            ],
            image: 'https://images.unsplash.com/photo-1614314107768-60db1d685e38?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80'
          },
          {
            id: 'uranus',
            name: 'Uranus',
            description: 'Uranus is the seventh planet from the Sun. It has the third-largest planetary radius and fourth-largest planetary mass in the Solar System. Uranus is similar in composition to Neptune.',
            distance: '2.9B km',
            radius: '25,362 km',
            mass: '8.68 × 10²⁵ kg',
            density: '1.27 g/cm³',
            orbitalPeriod: '84 years',
            rotation: '17.2 hours',
            moons: '27',
            gravity: '8.9 m/s²',
            discoverer: 'William Herschel',
            discoveryDate: 'March 13, 1781',
            bodyType: 'Ice Giant',
            perihelion: '2.75B km',
            aphelion: '3.00B km',
            eccentricity: '0.0472',
            inclination: '0.77°',
            axialTilt: '97.77°',
            temp: '-195°C',
            escape: '21.3 km/s',
            volume: '6.833 × 10¹³ km³',
            facts: [
              'Rotates on its side (almost 98° tilt)',
              'Has faint rings around it',
              'Has 27 known moons',
              'First planet discovered with a telescope'
            ],
            image: 'https://images.unsplash.com/photo-1614313913007-2b4ae8ce32d6?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80'
          },
          {
            id: 'neptune',
            name: 'Neptune',
            description: 'Neptune is the eighth and farthest known Solar planet from the Sun. In the Solar System, it is the fourth-largest planet by diameter, the third-most-massive planet, and the densest giant planet.',
            distance: '4.5B km',
            radius: '24,622 km',
            mass: '1.02 × 10²⁶ kg',
            density: '1.64 g/cm³',
            orbitalPeriod: '165 years',
            rotation: '16.1 hours',
            moons: '14',
            gravity: '11.2 m/s²',
            discoverer: 'Urbain Le Verrier, Johann Galle',
            discoveryDate: 'September 23, 1846',
            bodyType: 'Ice Giant',
            perihelion: '4.46B km',
            aphelion: '4.54B km',
            eccentricity: '0.0086',
            inclination: '1.77°',
            axialTilt: '28.32°',
            temp: '-200°C',
            escape: '23.5 km/s',
            volume: '6.254 × 10¹³ km³',
            facts: [
              'Windiest planet in the solar system',
              'Has the Great Dark Spot storm',
              'Has 14 known moons',
              'First planet predicted by mathematics'
            ],
            image: 'https://images.unsplash.com/photo-1630841539298-6d2bfc8dbfc1?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80'
          }
        ];
        
        // Populate planets grid
        populatePlanetsGrid(planets);
        
        // Populate planet comparison table
        populatePlanetComparison(planets);
        
        // Set up planet click handlers
        setupPlanetClickHandlers(planets);
        
        // Set up favorite button
        setupFavoriteButton();
        
        // Set up learn more button
        setupLearnMoreButton();
        
        // Set Earth as default selected planet
        selectPlanet('earth', planets);
      }
      
      // Populate planets grid with clickable planet items
      function populatePlanetsGrid(planets) {
        const gridContainer = document.getElementById('planets-grid');
        
        gridContainer.innerHTML = planets.map(planet => {
          const isFavorite = favoritePlanets.includes(planet.id);
          const isSelected = planet.id === currentPlanet;
          
          return `
            <div class="planet-item cursor-pointer group" data-planet="${planet.id}">
              <div class="bg-slate-800/50 border ${isSelected ? 'border-blue-500 bg-blue-500/10' : 'border-slate-700 hover:border-blue-500/50'} rounded-xl p-4 text-center transition-all">
                <div class="relative h-16 w-16 md:h-20 md:w-20 mx-auto mb-3">
                  <div class="w-full h-full rounded-full ${planet.id}-color flex items-center justify-center">
                    <i class="fas ${getPlanetIcon(planet.id)} text-xl ${planet.id}-icon"></i>
                  </div>
                  ${isFavorite ? `
                    <div class="absolute -top-1 -right-1 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center">
                      <i class="fas fa-heart text-white text-xs"></i>
                    </div>
                  ` : ''}
                </div>
                <h4 class="font-semibold text-sm md:text-base">${planet.name}</h4>
                <p class="text-slate-400 text-xs mt-1">${planet.bodyType}</p>
              </div>
            </div>
          `;
        }).join('');
      }
      
      // Get appropriate icon for each planet
      function getPlanetIcon(planetId) {
        const icons = {
          mercury: 'fa-fire',
          venus: 'fa-female',
          earth: 'fa-globe-americas',
          mars: 'fa-mars',
          jupiter: 'fa-star',
          saturn: 'fa-ring',
          uranus: 'fa-snowflake',
          neptune: 'fa-water'
        };
        return icons[planetId] || 'fa-globe';
      }
      
      // Populate planet comparison table
      function populatePlanetComparison(planets) {
        const tableBody = document.getElementById('planet-comparison-tbody');
        
        tableBody.innerHTML = planets.map(planet => {
          const typeClass = planet.bodyType === 'Gas Giant' ? 'bg-purple-500/20 text-purple-400' : 
                           planet.bodyType === 'Ice Giant' ? 'bg-blue-500/20 text-blue-400' : 
                           'bg-green-500/20 text-green-400';
          
          return `
            <tr class="hover:bg-slate-800/30 transition-colors cursor-pointer" data-planet="${planet.id}">
              <td class="px-4 md:px-6 py-3 md:py-4 sticky left-0 bg-slate-800/50 backdrop-blur-sm z-10">
                <div class="flex items-center">
                  <div class="w-8 h-8 rounded-full ${planet.id}-color mr-3 flex items-center justify-center">
                    <i class="fas ${getPlanetIcon(planet.id)} text-sm"></i>
                  </div>
                  <span class="font-semibold">${planet.name}</span>
                </div>
              </td>
              <td class="px-4 md:px-6 py-3 md:py-4">${planet.distance}</td>
              <td class="px-4 md:px-6 py-3 md:py-4">${planet.radius}</td>
              <td class="px-4 md:px-6 py-3 md:py-4">${planet.mass}</td>
              <td class="px-4 md:px-6 py-3 md:py-4">${planet.orbitalPeriod}</td>
              <td class="px-4 md:px-6 py-3 md:py-4">${planet.moons}</td>
              <td class="px-4 md:px-6 py-3 md:py-4">
                <span class="px-2 py-1 rounded-full text-xs font-semibold ${typeClass}">
                  ${planet.bodyType}
                </span>
              </td>
            </tr>
          `;
        }).join('');
        
        // Add click handlers to table rows
        const tableRows = document.querySelectorAll('#planet-comparison-tbody tr');
        tableRows.forEach(row => {
          row.addEventListener('click', function() {
            const planetId = this.getAttribute('data-planet');
            // Switch to planets section
            document.querySelector('[data-section="planets"]').click();
            
            // Select the planet
            setTimeout(() => {
              const planets = getPlanetData();
              selectPlanet(planetId, planets);
            }, 100);
          });
        });
      }
      
      // Get planet data (simulated)
      function getPlanetData() {
        // This would normally come from an API or data file
        // For now, we return a simple array
        return [
          { id: 'mercury', name: 'Mercury' },
          { id: 'venus', name: 'Venus' },
          { id: 'earth', name: 'Earth' },
          { id: 'mars', name: 'Mars' },
          { id: 'jupiter', name: 'Jupiter' },
          { id: 'saturn', name: 'Saturn' },
          { id: 'uranus', name: 'Uranus' },
          { id: 'neptune', name: 'Neptune' }
        ];
      }
      
      // Set up click handlers for planet items
      function setupPlanetClickHandlers(planets) {
        const planetItems = document.querySelectorAll('.planet-item');
        
        planetItems.forEach(item => {
          item.addEventListener('click', function() {
            const planetId = this.getAttribute('data-planet');
            selectPlanet(planetId, planets);
          });
        });
      }
      
      // Set up favorite button
      function setupFavoriteButton() {
        const favoriteBtn = document.getElementById('planet-favorite-btn');
        
        favoriteBtn.addEventListener('click', function() {
          const heartIcon = this.querySelector('i');
          const isFavorite = heartIcon.classList.contains('fas');
          
          if (isFavorite) {
            // Remove from favorites
            heartIcon.classList.remove('fas', 'text-red-500');
            heartIcon.classList.add('far');
            favoritePlanets = favoritePlanets.filter(id => id !== currentPlanet);
          } else {
            // Add to favorites
            heartIcon.classList.remove('far');
            heartIcon.classList.add('fas', 'text-red-500');
            if (!favoritePlanets.includes(currentPlanet)) {
              favoritePlanets.push(currentPlanet);
            }
          }
          
          // Save to localStorage
          localStorage.setItem('favoritePlanets', JSON.stringify(favoritePlanets));
          
          // Update planet grid
          const planets = getPlanetData();
          populatePlanetsGrid(planets.map(p => ({...p, id: p.id})));
        });
      }
      
      // Set up learn more button
      function setupLearnMoreButton() {
        const learnMoreBtn = document.getElementById('learn-more-btn');
        
        learnMoreBtn.addEventListener('click', function() {
          const planetName = document.getElementById('planet-detail-name').textContent;
          const wikiUrl = `https://en.wikipedia.org/wiki/${planetName}`;
          window.open(wikiUrl, '_blank');
        });
      }
      
      // Select and display planet details
      function selectPlanet(planetId, planets) {
        const planet = planets.find(p => p.id === planetId);
        if (!planet) return;
        
        // Update current planet
        currentPlanet = planetId;
        
        // Update planet details
        document.getElementById('planet-detail-name').textContent = planet.name;
        document.getElementById('planet-detail-description').textContent = planet.description;
        document.getElementById('planet-distance').textContent = planet.distance;
        document.getElementById('planet-radius').textContent = planet.radius;
        document.getElementById('planet-mass').textContent = planet.mass;
        document.getElementById('planet-density').textContent = planet.density;
        document.getElementById('planet-orbital-period').textContent = planet.orbitalPeriod;
        document.getElementById('planet-rotation').textContent = planet.rotation;
        document.getElementById('planet-moons').textContent = planet.moons;
        document.getElementById('planet-gravity').textContent = planet.gravity;
        document.getElementById('planet-discoverer').textContent = planet.discoverer;
        document.getElementById('planet-discovery-date').textContent = planet.discoveryDate;
        document.getElementById('planet-body-type').textContent = planet.bodyType;
        document.getElementById('planet-volume').textContent = planet.volume;
        document.getElementById('planet-perihelion').textContent = planet.perihelion;
        document.getElementById('planet-aphelion').textContent = planet.aphelion;
        document.getElementById('planet-eccentricity').textContent = planet.eccentricity;
        document.getElementById('planet-inclination').textContent = planet.inclination;
        document.getElementById('planet-axial-tilt').textContent = planet.axialTilt;
        document.getElementById('planet-temp').textContent = planet.temp;
        document.getElementById('planet-escape').textContent = planet.escape;
        
        // Update planet image
        const planetImage = document.getElementById('planet-detail-image');
        planetImage.src = planet.image;
        planetImage.alt = `${planet.name} planet detailed realistic render`;
        
        // Update planet facts
        const factsList = document.getElementById('planet-facts');
        factsList.innerHTML = planet.facts.map(fact => `
          <li class="flex items-start">
            <i class="fas fa-check text-green-400 mt-1 mr-2"></i>
            <span class="text-slate-300">${fact}</span>
          </li>
        `).join('');
        
        // Update favorite button
        const favoriteBtn = document.getElementById('planet-favorite-btn');
        const heartIcon = favoriteBtn.querySelector('i');
        if (favoritePlanets.includes(planetId)) {
          heartIcon.classList.remove('far');
          heartIcon.classList.add('fas', 'text-red-500');
        } else {
          heartIcon.classList.remove('fas', 'text-red-500');
          heartIcon.classList.add('far');
        }
        
        // Update active planet in grid
        updateActivePlanet(planetId);
      }
      
      // Update active planet styling in grid
      function updateActivePlanet(planetId) {
        const planetItems = document.querySelectorAll('.planet-item');
        
        planetItems.forEach(item => {
          const itemPlanetId = item.getAttribute('data-planet');
          const box = item.querySelector('div');
          
          if (itemPlanetId === planetId) {
            box.classList.add('border-blue-500', 'bg-blue-500/10');
            box.classList.remove('border-slate-700', 'hover:border-blue-500/50');
          } else {
            box.classList.remove('border-blue-500', 'bg-blue-500/10');
            box.classList.add('border-slate-700', 'hover:border-blue-500/50');
          }
        });
      }
      
      // Update live counters
      function updateLiveCounters() {
        // Update launches count (example data)
        setTimeout(() => {
          const launchesCount = document.getElementById('launches-count');
          const launchesCountMobile = document.getElementById('launches-count-mobile');
          
          launchesCount.textContent = '12 Launches';
          launchesCountMobile.textContent = '12';
        }, 1000);
      }
      
      // Update launches count
      function updateLaunchesCount(count) {
        const launchesCount = document.getElementById('launches-count');
        const launchesCountMobile = document.getElementById('launches-count-mobile');
        
        launchesCount.textContent = `${count} Launches`;
        launchesCountMobile.textContent = count;
      }
      
      // Format date for display
      function formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
          weekday: 'long',
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        });
      }
      
      // Simulate real-time updates
      setInterval(() => {
        const liveIndicator = document.querySelector('.animate-pulse');
        if (liveIndicator) {
          liveIndicator.style.opacity = liveIndicator.style.opacity === '0.5' ? '1' : '0.5';
        }
      }, 1000);