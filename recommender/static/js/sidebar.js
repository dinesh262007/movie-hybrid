// Sidebar Drawer open/close controls and Accordion Menu triggers
document.addEventListener('DOMContentLoaded', () => {
    const menuBtn = document.getElementById('menuBtn');
    const sidebar = document.getElementById('sidebar');
    const sidebarCloseBtn = document.getElementById('sidebarCloseBtn');

    if (menuBtn && sidebar) {
        menuBtn.setAttribute('aria-controls', 'sidebar');
        menuBtn.setAttribute('aria-expanded', 'false');

        menuBtn.addEventListener('click', () => {
            sidebar.classList.toggle('open');
            menuBtn.setAttribute('aria-expanded', String(sidebar.classList.contains('open')));
        });
    }

    if (sidebarCloseBtn && sidebar) {
        sidebarCloseBtn.addEventListener('click', () => {
            sidebar.classList.remove('open');
            menuBtn?.setAttribute('aria-expanded', 'false');
        });
    }

    const accordionItems = document.querySelectorAll('.accordion-item');

    const setItemState = (item, isOpen) => {
        const header = item.querySelector('.accordion-header');
        const content = item.querySelector('.accordion-content');

        item.classList.toggle('active', isOpen);
        header.setAttribute('aria-expanded', String(isOpen));
        // Expanded content must size naturally. Pixel-based max heights can
        // clip the last row at browser zoom levels such as 50% or 125%.
        content.style.maxHeight = isOpen ? 'none' : '0px';
    };

    accordionItems.forEach((item, index) => {
        const header = item.querySelector('.accordion-header');
        const content = item.querySelector('.accordion-content');
        const contentId = `sidebar-section-${index + 1}`;

        content.id = contentId;
        header.setAttribute('aria-controls', contentId);

        // Make sections declared active in the HTML visible immediately.
        setItemState(item, item.classList.contains('active'));

        header.addEventListener('click', () => {
            const shouldOpen = !item.classList.contains('active');
            accordionItems.forEach(acc => setItemState(acc, false));
            if (shouldOpen) setItemState(item, true);
        });
    });

    // Recalculate the open panel if wrapping changes at a new viewport width.
    window.addEventListener('resize', () => {
        const activeItem = document.querySelector('.accordion-item.active');
        if (activeItem) setItemState(activeItem, true);
    });
});
