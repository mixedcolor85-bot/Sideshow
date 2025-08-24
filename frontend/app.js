// -------------------
// 갤러리 요소
// -------------------
const gallery = document.getElementById('gallery');

// -------------------
// 갤러리 섹션 생성 함수
// -------------------
function createArtSection({ title, artist, description, image }) {
  const section = document.createElement('section');
  section.className = 'art-section';

  const img = document.createElement('img');
  img.src = image; // 외부 이미지 URL 사용
  img.alt = title;

  const desc = document.createElement('div');
  desc.className = 'art-description';
  desc.innerHTML = `<h2>${title}</h2><p><strong>${artist}</strong><br>${description}</p>`;

  section.appendChild(img);
  section.appendChild(desc);
  gallery.appendChild(section);

  // 스크롤 애니메이션 적용
  setTimeout(() => section.classList.add('visible'), 100);
}

// -------------------
// 테스트용 외부 이미지 데이터
// -------------------
const artworks = [
  {
    title: "Test Art 1",
    artist: "Local Artist",
    description: "This is a test artwork using an external link",
    image: "https://i.imgur.com/yourImageId1.jpg" // 여기에 실제 링크 사용
  },
  {
    title: "Test Art 2",
    artist: "Local Artist",
    description: "Another test artwork",
    image: "https://i.imgur.com/yourImageId2.jpg" // 여기에 실제 링크 사용
  }
];

// -------------------
// 초기 로드
// -------------------
artworks.forEach(createArtSection);

// -------------------
// 스크롤 애니메이션
// -------------------
window.addEventListener('scroll', () => {
  document.querySelectorAll('.art-section').forEach(section => {
    const top = section.getBoundingClientRect().top;
    if (top < window.innerHeight - 100) section.classList.add('visible');
  });
});

// -------------------
// 서버에서 데이터 불러오기 (선택)
// -------------------
async function loadArtworksFromBackend() {
  try {
    const res = await fetch('http://localhost:3000/api/artworks');
    if (!res.ok) throw new Error('Failed to fetch artworks');
    const data = await res.json();
    gallery.innerHTML = '';
    data.forEach(art => {
      // 로컬 이미지 대신 임시 외부 링크로 변환 가능
      art.image = `https://i.imgur.com/yourImageId.jpg`;
      createArtSection(art);
    });
  } catch (err) {
    console.error(err);
  }
}

// loadArtworksFromBackend(); // 필요 시 주석 해제
