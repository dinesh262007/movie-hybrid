// app bootstrap
document.addEventListener('DOMContentLoaded', () => {
    console.log('Cinemix v2 Recommender app initialized successfully!');
    
    // Auto-close sidebar on mobile/tablet when clicking outside of it
    document.addEventListener('click', (e) => {
        const sidebar = document.getElementById('sidebar');
        const menuBtn = document.getElementById('menuBtn');
        
        if (sidebar && sidebar.classList.contains('open')) {
            // If click was outside both the sidebar and the menu toggle button
            if (!sidebar.contains(e.target) && !menuBtn.contains(e.target)) {
                sidebar.classList.remove('open');
            }
        }
    });
});
