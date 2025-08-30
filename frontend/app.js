// -------------------
// 갤러리 요소
// -------------------
const gallery = document.getElementById('gallery');
const seen = new Set();
const loadingSpinner = document.getElementById('loading-spinner');

// ⭐ 슬라이더 요소 추가 ⭐
const sliderWrapper = document.querySelector('.slider-wrapper');

// -------------------
// 갤러리 섹션 생성
// -------------------
function createArtSection({ title, artist, description, image }) {
  const section = document.createElement('section');
  section.className = 'art-section';

  const img = document.createElement('img');
  img.src = image;
  img.alt = title;

  const desc = document.createElement('div');
  desc.className = 'art-description';
  desc.innerHTML = `<h2>${title}</h2><p><strong>${artist}</strong><br>${description}</p>`;

  section.appendChild(img);
  section.appendChild(desc);
  gallery.appendChild(section);

  setTimeout(() => section.classList.add('visible'), 100);
}

// ⭐ 슬라이더 아이템 생성 함수 추가 ⭐
function createSliderItem(imageSrc) {
  const item = document.createElement('div');
  item.className = 'slider-item';
  const img = document.createElement('img');
  img.src = imageSrc;
  img.alt = 'Artwork';
  item.appendChild(img);
  return item;
}

// -------------------
// 서버에서 DB 데이터 불러오기 (수정)
// -------------------
async function loadArtworksFromBackend() {
  try {
    // ⭐ ⭐ ⭐ 가장 중요한 수정 부분 ⭐ ⭐ ⭐
    // window.location.hostname이 localhost가 아닐 때는 포트 번호를 추가하지 않습니다.
    const hostname = window.location.hostname;
    let backendUrl = window.location.protocol + '//' + hostname;
    if (hostname === 'localhost' || hostname === '127.0.0.1') {
      backendUrl += ':3000';
    }
    
    // 로딩 시작
    loadingSpinner.style.display = 'flex';
    
    const res = await fetch(`${backendUrl}/api/artworks`);
    if (!res.ok) throw new Error('Failed to fetch artworks');
    const data = await res.json();

    gallery.innerHTML = '';
    // ⭐ 슬라이더 초기화 ⭐
    sliderWrapper.innerHTML = '';

    const imagePaths = [];

    data.forEach(art => {
      if (!seen.has(art.image)) {
        seen.add(art.image);
        const imagePath = `/img/${art.image}`; // 이미지 경로 구성
        
        // 메인 갤러리 채우기
        createArtSection({ ...art, image: imagePath });
        // 슬라이더에 사용할 이미지 경로 저장
        imagePaths.push(imagePath);
      }
    });

    // ⭐ 슬라이더에 이미지 추가 ⭐
    // 애니메이션을 부드럽게 만들기 위해 이미지 목록을 2번 반복
    const repeatedImages = [...imagePaths, ...imagePaths];
    repeatedImages.forEach(imagePath => {
      const item = createSliderItem(imagePath);
      sliderWrapper.appendChild(item);
    });

  } catch (err) {
    console.error(err);
  } finally {
    // 로딩 종료 (성공/실패 무관)
    loadingSpinner.style.display = 'none';
  }
}

// -------------------
// 초기 로드
// -------------------
loadArtworksFromBackend();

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
// 라이트박스 기능 (슬라이더 이미지도 지원하도록 수정)
// -------------------
const lightbox = document.getElementById('lightbox');
const lightboxImg = lightbox.querySelector('img');

document.addEventListener('click', e => {
  // 이미지 클릭 시 라이트박스 열기 (갤러리 또는 슬라이더 이미지 모두)
  if (e.target.tagName === 'IMG' && (e.target.closest('.art-section') || e.target.closest('.slider-item'))) {
    lightboxImg.src = e.target.src;
    lightbox.classList.add('active');
  }

  // 라이트박스 배경 또는 이미지 클릭 시 닫기
  if (e.target.id === 'lightbox' || e.target === lightboxImg) {
    lightbox.classList.remove('active');
  }
});

// ESC 키로 라이트박스 닫기
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') lightbox.classList.remove('active');
});