function toggleDropdown() {
    const dropdown = document.getElementById('userDropdown');
    dropdown.style.display = dropdown.style.display === 'none' || dropdown.style.display === ''
      ? 'block'
      : 'none';
  }
  window.onclick = function(event) {
    if (!event.target.closest('.Sign-Up')) {
      document.getElementById('userDropdown').style.display = 'none';
    }
  }