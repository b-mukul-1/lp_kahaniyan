/**
 * Matches the page to the ad: ?s=bhabhi (default) | ?s=padosan | ?s=kamra
 * Runs inline-blocking right after the hero markup, so there is no flash.
 * Every line below happens in the story. Keep it that way: an ad or headline
 * that promises something the episode does not contain is misleading.
 */
(() => {
  const STORIES = {
    bhabhi: { id: 'bhabhi-ne-aakhir-aisa-kya-kiya' }, // copy is in index.html
    padosan: {
      id: 'padosan-ka-raaz',
      headline: 'Padosan ne madad maangi, <em>ya jaal bichhaya?</em>',
      hook: 'Raat 2 baje kaanch tootne ki aawaaz aayi. Sameer ne darwaza khola, aur wo raat uski zindagi badal gayi.',
      alt: 'Saree mein ek aurat apne flat ke darwaze ke bahar, ghabrai hui'
    },
    kamra: {
      id: 'band-kamre-ka-kissa',
      headline: 'Band kamra, do ajnabee, <em>aur ek jhooth.</em>',
      hook: 'Toofan mein raasta band hai. Khel sach bolne ka hai, aur briefcase mein ek bhari hui revolver.',
      alt: 'Barish ki raat, ek aadmi aur ek aurat gambhir baat karte hue'
    }
  };
  const asked = new URLSearchParams(location.search).get('s');
  const key = Object.hasOwn(STORIES, asked) ? asked : 'bhabhi';
  const story = STORIES[key];
  window.RAAZ_STORY = { key, id: story.id, preview: `assets/preview/${key}.mp3` };
  if (key === 'bhabhi') return;

  const img = document.getElementById('heroImage');
  img.src = `assets/hero/${key}.webp`;
  img.alt = story.alt;
  document.getElementById('heroHeadline').innerHTML = story.headline;
  document.getElementById('heroHook').textContent = story.hook;
})();
