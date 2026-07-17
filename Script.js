   // ================================================================
        //  PIXABAY API CONFIG
        // ================================================================
        const PIXABAY_KEY = '56724246-4059ca22a6e48498915cc5aad';
        const PIXABAY_URL = 'https://pixabay.com/api/';

        let currentQuery = 'nature wallpaper';
        let page = 1;
        let isLoading = false;
        let hasMore = true;
        let currentImages = [];
        let lbIndex = 0;
        let isCarousel = false;

        // DOM refs
        const container = document.getElementById('galleryContainer');
        const trigger = document.getElementById('loadTrigger');
        const loadMoreBtn = document.getElementById('loadMoreBtn');
        const lightbox = document.getElementById('lightbox');
        const lbImage = document.getElementById('lbImage');
        const lbTitle = document.getElementById('lbTitle');
        const lbAuthor = document.getElementById('lbAuthor');
        const lbLikes = document.getElementById('lbLikes');
        const lbDownloads = document.getElementById('lbDownloads');
        const lbCounter = document.getElementById('lbCounter');
        const thumbStrip = document.getElementById('thumbStrip');
        const viewToggle = document.getElementById('viewToggle');
        const themeToggle = document.getElementById('themeToggle');
        const themeIcon = document.getElementById('themeIcon');
        const backToTop = document.getElementById('backToTop');
        const htmlElement = document.documentElement;

        // ================================================================
        //  THEME ENGINE
        // ================================================================
        function setTheme(theme) {
            htmlElement.setAttribute('data-theme', theme);
            localStorage.setItem('nova-theme', theme);
            themeIcon.className = theme === 'dark' ? 'fas fa-moon' : 'fas fa-sun';
        }
        const savedTheme = localStorage.getItem('nova-theme') || 'dark';
        setTheme(savedTheme);
        themeToggle.addEventListener('click', () => {
            const current = htmlElement.getAttribute('data-theme');
            setTheme(current === 'dark' ? 'light' : 'dark');
        });

        // ================================================================
        //  ULTRA SMOOTH CURSOR ENGINE (0.38 Lerp - Perfect Balance)
        // ================================================================
        const cursor = document.getElementById("cursorRing");

        let mouseX = 0;
        let mouseY = 0;
        let currentX = 0;
        let currentY = 0;

        // Track mouse position
        window.addEventListener("pointermove", (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
        });

        // Hide cursor when leaving window
        document.addEventListener("mouseleave", () => {
            cursor.classList.add("hidden");
        });
        document.addEventListener("mouseenter", () => {
            cursor.classList.remove("hidden");
        });

        // Animation loop with smooth lerp
        function animateCursor() {
            // 0.38 gives a perfect balance of smoothness and responsiveness
            currentX += (mouseX - currentX) * 1.0;
            currentY += (mouseY - currentY) * 1.0;

            cursor.style.left = currentX + "px";
            cursor.style.top = currentY + "px";

            requestAnimationFrame(animateCursor);
        }
        animateCursor();

        // Hover & Click effects on interactive elements
        document.querySelectorAll('button, .gallery-item, .thumb, .lb-control, .cat-pill, input, .switch, a').forEach(el => {
            el.addEventListener('mouseenter', () => {
                cursor.classList.add('hovering');
            });
            el.addEventListener('mouseleave', () => {
                cursor.classList.remove('hovering');
            });
            el.addEventListener('mousedown', () => {
                cursor.classList.add('clicking');
            });
            el.addEventListener('mouseup', () => {
                cursor.classList.remove('clicking');
            });
        });

        // ================================================================
        //  BACK TO TOP
        // ================================================================
        window.addEventListener('scroll', () => {
            if (window.scrollY > 400) backToTop.classList.add('visible');
            else backToTop.classList.remove('visible');
        });
        backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

        // ================================================================
        //  API CALL
        // ================================================================
        async function fetchImages(query, pageNum = 1) {
            const url =
                `${PIXABAY_URL}?key=${PIXABAY_KEY}&q=${encodeURIComponent(query)}&page=${pageNum}&per_page=24&image_type=all&orientation=all&safesearch=true`;
            try {
                const res = await fetch(url);
                if (!res.ok) throw new Error(`HTTP ${res.status}`);
                const data = await res.json();
                return data.hits || [];
            } catch (error) {
                console.error('API Error:', error);
                return [];
            }
        }

        // ================================================================
        //  DOWNLOAD FULL 4K
        // ================================================================
        async function downloadFullQuality(url, filename) {
            try {
                const response = await fetch(url);
                const blob = await response.blob();
                const link = document.createElement('a');
                link.href = URL.createObjectURL(blob);
                link.download = filename || 'nova_wallpaper.jpg';
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                URL.revokeObjectURL(link.href);
            } catch (e) {
                window.open(url, '_blank');
            }
        }

        // ================================================================
        //  RENDER
        // ================================================================
        function renderSkeletons(count = 6) {
            for (let i = 0; i < count; i++) {
                const skel = document.createElement('div');
                skel.className = 'skeleton';
                if (isCarousel) skel.style.cssText =
                    'flex: 0 0 300px; height: 400px; margin-right: 20px; border-radius: 16px; background: var(--bg-surface);';
                container.appendChild(skel);
            }
        }

        function renderImages(images, append = true) {
            if (!append) { container.innerHTML = '';
                currentImages = []; }
            if (!images || images.length === 0) {
                trigger.textContent = '✨ No wallpapers found. Try another category.';
                hasMore = false;
                return;
            }

            const fragment = document.createDocumentFragment();
            images.forEach((img) => {
                const item = document.createElement('figure');
                item.className = 'gallery-item';
                if (isCarousel) {
                    item.style.cssText = 'flex: 0 0 300px; height: 400px; margin-right: 20px;';
                }
                item.dataset.index = currentImages.length;

                const preview = img.webformatURL || img.previewURL;
                const full = img.fullHDURL || img.largeImageURL || img.imageURL || preview;
                const alt = img.tags || 'Wallpaper';
                const user = img.user || 'Pixabay Artist';
                const id = img.id;

                item.innerHTML = `
                        <img src="${preview}" alt="${alt}" loading="lazy" decoding="async" />
                        <div class="card-actions">
                            <button class="card-btn view-btn" title="View"><i class="fas fa-expand"></i></button>
                            <button class="card-btn download-btn" title="Download 4K"><i class="fas fa-download"></i></button>
                        </div>
                        <figcaption class="item-overlay">
                            <h4>${alt.length > 28 ? alt.substring(0, 28) + '…' : alt}</h4>
                            <p>📸 ${user}</p>
                        </figcaption>
                    `;

                item.querySelector('.view-btn').addEventListener('click', (e) => {
                    e.stopPropagation();
                    openLightbox(parseInt(item.dataset.index));
                });
                item.querySelector('.download-btn').addEventListener('click', (e) => {
                    e.stopPropagation();
                    downloadFullQuality(full, `${id}_4k_wallpaper.jpg`);
                });
                item.addEventListener('click', () => openLightbox(parseInt(item.dataset.index)));

                fragment.appendChild(item);
                currentImages.push({ ...img, fullUrl: full });
                requestAnimationFrame(() => item.classList.add('visible'));
            });

            container.appendChild(fragment);
            trigger.textContent = images.length > 0 ? 'Scroll for more wallpapers...' : '✨ End of collection.';
            hasMore = images.length > 0;
        }

        // ================================================================
        //  VIEW MODE TOGGLE
        // ================================================================
        function toggleViewMode() {
            isCarousel = viewToggle.checked;
            currentImages = [];
            page = 1;
            hasMore = true;
            container.className = isCarousel ? 'gallery-carousel' : 'gallery-masonry';
            container.innerHTML = '';
            loadMore(true);
        }
        viewToggle.addEventListener('change', toggleViewMode);

        // ================================================================
        //  LOAD MORE
        // ================================================================
        async function loadMore(reset = false) {
            if (isLoading) return;
            if (!reset && !hasMore) return;

            if (reset) {
                page = 1;
                hasMore = true;
                container.innerHTML = '';
                renderSkeletons(isCarousel ? 4 : 10);
            } else {
                renderSkeletons(isCarousel ? 2 : 6);
            }

            isLoading = true;
            trigger.textContent = '⏳ Loading 4K Wallpapers...';
            loadMoreBtn.textContent = 'Loading...';

            const results = await fetchImages(currentQuery, page);
            container.querySelectorAll('.skeleton').forEach(el => el.remove());

            if (results.length === 0) {
                hasMore = false;
                trigger.textContent = '✨ No wallpapers. Try another vibe.';
                isLoading = false;
                loadMoreBtn.textContent = 'Load More';
                if (reset && container.children.length === 0) {
                    container.innerHTML =
                        `<div style="grid-column:1/-1; text-align:center; padding:80px 20px; color:var(--text-muted);">No results for "${currentQuery}". Try something else!</div>`;
                }
                return;
            }

            renderImages(results, !reset);
            page++;
            isLoading = false;
            trigger.textContent = hasMore ? 'Scroll for more wallpapers...' : '✨ End of collection.';
            loadMoreBtn.textContent = 'Load More';
        }

        // ================================================================
        //  LIGHTBOX
        // ================================================================
        function openLightbox(index) {
            if (currentImages.length === 0) return;
            lbIndex = index;
            lightbox.classList.add('active');
            document.body.style.overflow = 'hidden';
            updateLightbox();
        }

        function closeLightbox() {
            lightbox.classList.remove('active');
            document.body.style.overflow = 'auto';
        }

        function updateLightbox() {
            const img = currentImages[lbIndex];
            if (!img) return;
            lbImage.src = img.fullUrl || img.webformatURL;
            lbTitle.textContent = img.tags || img.alt_description || 'Untitled';
            lbAuthor.textContent = img.user || 'Artist';
            lbLikes.textContent = img.likes || 0;
            lbDownloads.textContent = img.downloads || 0;
            lbCounter.textContent = `${lbIndex + 1} / ${currentImages.length}`;

            thumbStrip.innerHTML = '';
            currentImages.forEach((item, idx) => {
                const thumb = document.createElement('div');
                thumb.className = 'thumb';
                if (idx === lbIndex) thumb.classList.add('active-thumb');
                const tImg = document.createElement('img');
                tImg.src = item.webformatURL || item.previewURL;
                tImg.alt = item.tags || '';
                thumb.appendChild(tImg);
                thumb.addEventListener('click', () => { lbIndex = idx;
                    updateLightbox(); });
                thumbStrip.appendChild(thumb);
            });
            const active = thumbStrip.querySelector('.active-thumb');
            if (active) active.scrollIntoView({ behavior: 'smooth', inline: 'center' });
        }

        function navigateLb(d) {
            if (currentImages.length === 0) return;
            lbIndex = (lbIndex + d + currentImages.length) % currentImages.length;
            updateLightbox();
        }

        // ================================================================
        //  EVENTS
        // ================================================================

        document.getElementById('categoryStrip').addEventListener('click', (e) => {
            const pill = e.target.closest('.cat-pill');
            if (!pill) return;
            document.querySelectorAll('.cat-pill').forEach(p => p.classList.remove('active'));
            pill.classList.add('active');
            currentQuery = pill.dataset.query;
            loadMore(true);
        });

        const observer = new IntersectionObserver((entries) => {
            if (entries[0].isIntersecting) loadMore(false);
        }, { rootMargin: '300px' });
        observer.observe(trigger);

        loadMoreBtn.addEventListener('click', () => loadMore(false));

        document.getElementById('prevLb').addEventListener('click', (e) => { e.stopPropagation();
            navigateLb(-1); });
        document.getElementById('nextLb').addEventListener('click', (e) => { e.stopPropagation();
            navigateLb(1); });
        document.getElementById('closeLb').addEventListener('click', closeLightbox);

        document.getElementById('downloadLbBtn').addEventListener('click', () => {
            const img = currentImages[lbIndex];
            if (img) downloadFullQuality(img.fullUrl || img.largeImageURL, `${img.id}_4k_wallpaper.jpg`);
        });

        document.getElementById('shareBtn').addEventListener('click', async () => {
            const img = currentImages[lbIndex];
            if (!img) return;
            const url = img.fullUrl || img.webformatURL;
            if (navigator.share) {
                try { await navigator.share({ title: img.tags || 'Wallpaper', url: url }); } catch (e) {}
            } else {
                navigator.clipboard.writeText(url).then(() => alert('✅ Wallpaper URL copied!'));
            }
        });
        lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });

        document.addEventListener('keydown', (e) => {
            if (lightbox.classList.contains('active')) {
                if (e.key === 'ArrowLeft') navigateLb(-1);
                else if (e.key === 'ArrowRight') navigateLb(1);
                else if (e.key === 'Escape') closeLightbox();
            }
        });

        document.getElementById('lbContainer').addEventListener('wheel', (e) => {
            e.preventDefault();
            let scale = parseFloat(lbImage.style.transform.replace(/[^0-9.]/g, '')) || 1;
            scale = Math.min(Math.max(0.5, scale + (e.deltaY > 0 ? -0.1 : 0.1)), 3.5);
            lbImage.style.transform = `scale(${scale})`;
        }, { passive: false });

        let startX = 0,
            startY = 0;
        lightbox.addEventListener('touchstart', (e) => {
            startX = e.changedTouches[0].screenX;
            startY = e.changedTouches[0].screenY;
        }, { passive: true });
        lightbox.addEventListener('touchend', (e) => {
            const dx = startX - e.changedTouches[0].screenX;
            const dy = startY - e.changedTouches[0].screenY;
            if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 50) navigateLb(dx > 0 ? 1 : -1);
        }, { passive: true });

        // ================================================================
        //  INIT
        // ================================================================
        renderSkeletons(10);
        loadMore(true);
        console.log('🚀 NOVA Engine Active. Premium Smooth Cursor Ready.');