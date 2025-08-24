const gallery = document.getElementById('gallery');

// 갤러리 섹션 생성
function createArtSection({ title, artist, description, image }) {
  const section = document.createElement('section');
  section.className = 'art-section';

  const img = document.createElement('img');
  img.src = `http://localhost:3000/img/${image}`;
  img.alt = title;

  const desc = document.createElement('div');
  desc.className = 'art-description';
  desc.innerHTML = `<h2>${title}</h2><p><strong>${artist}</strong><br>${description}</p>`;

  section.appendChild(img);
  section.appendChild(desc);
  gallery.appendChild(section);

  setTimeout(() => section.classList.add('visible'), 100);
}

// 서버에서 작품 불러오기
async function loadArtworks() {
  const res = await fetch('http://localhost:3000/api/artworks');
  const artworks = await res.json();
  gallery.innerHTML = ''; // 기존 프레임 초기화
  artworks.forEach(createArtSection);
}

// 스크롤 애니메이션
window.addEventListener('scroll', () => {
  document.querySelectorAll('.art-section').forEach(section => {
    const top = section.getBoundingClientRect().top;
    if (top < window.innerHeight - 100) section.classList.add('visible');
  });
});


// 초기 로드
loadArtworks(); // 서버 DB에서 불러오기
