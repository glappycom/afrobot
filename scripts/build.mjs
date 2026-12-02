import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');
const header = read('src/partials/header.html').trim();
const footer = read('src/partials/footer.html').trim();
const roles = read('src/partials/roles.html').trim();
const register = read('src/partials/register.html').trim();
const videoItems = read('src/partials/videos.html').trim().split(/(?=<article\b)/).map((item) => item.trim()).filter(Boolean);
const plan = read('src/partials/plan.html').trim();
const videosHome = videoItems.slice(0, 3).join('\n');
const videosAll = videoItems.join('\n');
const layout = read('src/layout.html');
const impact = JSON.parse(read('content/impact.json'));
const facts = JSON.parse(read('content/facts.json'));
const media = JSON.parse(read('content/media.json'));
const site = JSON.parse(read('content/site.json'));

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

function mediaLabel(item) {
  const name = item.caption || item.title || '';
  return item.year ? name + ', ' + item.year : name;
}

function matchesChapter(item, chapter) {
  if (!chapter) return true;
  if (item.chapter === chapter) return true;
  return Array.isArray(item.chapters) && item.chapters.includes(chapter);
}

function shotImg(item) {
  const width = item.thumbWidth || item.width;
  const height = item.thumbHeight || item.height;
  const src = item.thumb || item.src;
  const img = '<img src="' + esc(src) + '" alt="' + esc(item.alt) + '" width="' + width + '" height="' + height + '" loading="lazy" decoding="async">';
  if (!item.avif && !item.webp) return img;
  const sizes = item.sizes || '(max-width: 800px) calc(100vw - 48px), (max-width: 1100px) calc(50vw - 36px), 380px';
  const weight = item.thumbWidth || item.width;
  let sources = '';
  if (item.avif) sources += '<source type="image/avif" srcset="' + esc(item.avif) + ' ' + weight + 'w" sizes="' + esc(sizes) + '">';
  if (item.webp) sources += '<source type="image/webp" srcset="' + esc(item.webp) + ' ' + weight + 'w" sizes="' + esc(sizes) + '">';
  return '<picture>' + sources + img + '</picture>';
}

function galleryHtml(place, chapter) {
  const photos = (media.photos || []).filter((item) => item.place === place && item.consent && matchesChapter(item, chapter));
  if (!photos.length) return chapter ? '' : '<p class="media-empty">' + esc(media.empty?.[place] || 'No photos of this place are on the site yet.') + '</p>';
  const shots = photos.map((item) => {
    const label = mediaLabel(item);
    return '<button type="button" class="work-shot" data-full="' + esc(item.src) + '" data-alt="' + esc(item.alt) + '" data-caption="' + esc(label) + '">'
      + shotImg(item)
      + '<span class="work-shot__cap">' + esc(label) + '</span></button>';
  }).join('\n');
  return '<div class="work-gallery">' + shots
    + '<dialog class="work-lightbox"><button type="button" class="work-lightbox__close">Close</button><img alt=""><p></p></dialog></div>';
}

function videoCaption(item) {
  const label = esc(mediaLabel(item));
  if (!item.subtitle) return label;
  return label + '<span class="video-card__sub">' + esc(item.subtitle) + '</span>';
}

function videoHtml(place, chapter) {
  const clips = (media.videos || []).filter((item) => item.place === place && item.consent && matchesChapter(item, chapter));
  if (!clips.length) return '';
  return clips.map((item) => {
    const label = videoCaption(item);
    if (item.kind === 'ambient') {
      const width = item.width || 1280;
      const height = item.height || 720;
      return '<figure><video class="loopclip" data-ambient controls muted loop playsinline preload="none" poster="' + esc(item.poster) + '" width="' + width + '" height="' + height + '">'
        + '<source src="' + esc(item.src) + '" type="video/mp4"></video>'
        + '<img class="clip-still" src="' + esc(item.poster) + '" alt="" width="' + width + '" height="' + height + '" loading="lazy" decoding="async">'
        + '<figcaption>' + label + '</figcaption></figure>';
    }
    if (item.kind === 'file') {
      return '<figure class="work-video"><video controls playsinline preload="metadata" poster="' + esc(item.poster) + '">'
        + '<source src="' + esc(item.src) + '" type="video/mp4"></video><figcaption>' + label + '</figcaption></figure>';
    }
    // YouTube cards stay hidden until an id is set, so a pending Dallas film is not a broken embed.
    if (!item.id) return '';
    return '<figure class="work-video"><div class="video-facade"><button type="button" class="video-play" data-video="' + esc(item.id) + '" aria-label="Play video: ' + esc(item.title) + '">'
      + '<img src="' + esc(item.poster) + '" alt="Preview image: ' + esc(item.title) + '" width="480" height="360" loading="lazy" decoding="async">'
      + '<span class="video-play__icon" aria-hidden="true"></span></button></div><figcaption>' + label + '</figcaption></figure>';
  }).filter(Boolean).join('\n');
}

const orgJson = `<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "EducationalOrganization",
  "name": "AfroBot",
  "url": "https://afrobot.org/",
  "email": "hello@afrobot.org",
  "description": "Kids-only youth robotics and AI program."
}
</script>`;

const pages = [
  ['mentorship.html', 'mentorship.html', 'Mentorship · AfroBot', 'Coach a team during a session. University students in North America have expressed interest in mentoring.', '/mentorship', ''],
  ['about.html', 'about.html', 'About · AfroBot', 'AfroBot is a program of Glappy Foundation, a Texas nonprofit corporation. Kids in Africa have been building robots since November 2022.', '/about', ''],
  ['our-why.html', 'our-why.html', 'Our Why · AfroBot', 'AfroBot is a platform for the African dream. Why access to practical AI and robotics education matters, how students take part, and how to get involved.', '/our-why', ''],
  ['programs.html', 'programs.html', 'Programs · AfroBot', 'Academy, League, and Innovation Lab. Discover through Advance. $100 per child for a camp week is the participation goal.', '/programs', '<link rel="preload" as="image" href="assets/photos/bamenda-robotics-kit.webp" type="image/webp" fetchpriority="high">'],
  ['usa.html', 'usa.html', 'North America · AfroBot', 'A 2024 pilot in North America, with about 30 students and five to six teams. The 2027 season is proposed.', '/usa', ''],
  ['africa.html', 'africa.html', 'AfroBot Africa · AfroBot', 'Classes began in November 2022. Nearly 5,000 children have trained in holiday programs. About 3,200 students are actively learning at partner schools in Africa.', '/africa', ''],
  ['impact.html', 'impact.html', 'Our Impact · AfroBot', 'Founder-reported counts: about 5,000 children trained in Africa and about 30 in the 2024 North America pilot.', '/impact', ''],
  ['moonshot.html', 'moonshot.html', 'Our Moonshot · AfroBot', 'A hope to teach many more kids to build robots without ten times the teachers or rooms. We have not done it.', '/moonshot', ''],
  ['collaboration.html', 'collaboration.html', 'Teams in two places · AfroBot', 'We plan for a North America group and an Africa group to share a project. No date yet.', '/collaboration', ''],
  ['challenge.html', 'challenge.html', 'Global Innovation Challenge · AfroBot', 'Project ideas for student teams. No date, prize, or list of kids yet.', '/challenge', ''],
  ['competitions.html', 'competitions.html', 'Competitions · AfroBot', 'The 2027 plan scales the North America pilot to about 15 teams and about 90 students, beside the program in Africa. It is not a new pilot.', '/competitions', ''],
  ['university-pathways.html', 'university-pathways.html', 'University Pathways · AfroBot', 'Older students mentor younger teams with an adult coach.', '/university-pathways', ''],
  ['community.html', 'community.html', 'Community · AfroBot', 'Parents, students through a parent, mentors, sponsors, schools, and manufacturers can register interest.', '/community', '<link rel="preload" as="image" href="assets/photos/bamenda-mentors-lab-800.webp" media="(max-width: 800px)" fetchpriority="high"><link rel="preload" as="image" href="assets/photos/bamenda-mentors-lab.webp" media="(min-width: 801px)" fetchpriority="high">'],
  ['partners.html', 'partners.html', 'Partners · AfroBot', 'Partner on the 2027 North America scale-up. Names are not listed until a partnership is confirmed.', '/partners', ''],
  ['events.html', 'events.html', 'Events · AfroBot', 'North America Build Day, 2024. The 2027 footprint is North America and Africa.', '/events', ''],
  ['contact.html', 'contact.html', 'Contact · AfroBot', 'Write to AfroBot at hello@afrobot.org.', '/contact', ''],
  ['privacy.html', 'privacy.html', 'Privacy · AfroBot', 'What the AfroBot interest form collects.', '/privacy', ''],
  ['terms.html', 'terms.html', 'Terms · AfroBot', 'Sessions aren’t open for registration on this site yet.', '/terms', ''],
  ['child-safety.html', 'child-safety.html', 'Child safety · AfroBot', 'Children take part through a parent or guardian. Supervision, photo consent, reporting, and event safety.', '/child-safety', ''],
  ['accessibility.html', 'accessibility.html', 'Accessibility · AfroBot', 'AfroBot aims for WCAG 2.2 AA. Report a barrier to hello@afrobot.org.', '/accessibility', ''],
  ['volunteer.html', 'volunteer.html', 'Volunteer · AfroBot', 'Share what you know with the next generation of builders.', '/volunteer', ''],
  ['partnership.html', 'partnership.html', 'Partnership inquiries · AfroBot', 'Sponsorship and partnership inquiries.', '/partnership', ''],
  ['schools.html', 'schools.html', 'Bring AfroBot to your school · AfroBot', 'Tell us about your school, and we’ll reach out to set it up.', '/schools', ''],
  ['social.html', 'social.html', 'Social · AfroBot', 'Reach AfroBot at hello@afrobot.org for session updates.', '/social', ''],
];

for (const [out, src, title, description, urlPath, headExtra] of pages) {
  let content = read(path.join('src/pages', src)).trim();
  content = content.replaceAll('{{roles}}', roles);
  content = content.replaceAll('{{videos-home}}', videosHome);
  content = content.replaceAll('{{videos}}', videosAll);
  content = content.replace(/\{\{register(?::([a-z]+))?\}\}/g, (_, intent) => register.replaceAll('{{default-intent}}', intent || ''));
  content = content.replace(/\{\{gallery:([a-z]+)(?::([a-z0-9-]+))?\}\}/g, (_, place, chapter) => galleryHtml(place, chapter));
  content = content.replace(/\{\{videos:([a-z]+)(?::([a-z0-9-]+))?\}\}/g, (_, place, chapter) => videoHtml(place, chapter));
  content = content.replaceAll('{{plan}}', plan);
  for (const [key, value] of Object.entries(facts)) {
    if (key === 'verified' || key === 'source') continue;
    content = content.replaceAll('{{facts.' + key + '}}', esc(String(value)));
  }
  for (const [key, value] of Object.entries(impact)) content = content.replaceAll('{{impact.' + key + '}}', esc(String(value)));
  content = content.replaceAll('{{stage-mode}}', site.stageNames === 'access' ? 'access' : 'current');
  if (out === 'volunteer.html') content = content.replace('action="/api/interest"', 'action="/api/volunteer"');
  if (content.includes('{{')) throw new Error('Unresolved placeholder in ' + src);
  const html = layout
    .replaceAll('{{TITLE}}', esc(title))
    .replaceAll('{{DESCRIPTION}}', esc(description))
    .replaceAll('{{CANONICAL}}', 'https://afrobot.org' + urlPath)
    .replaceAll('{{HEAD_EXTRA}}', headExtra)
    .replaceAll('{{HEADER}}', header)
    .replaceAll('{{FOOTER}}', footer)
    .replaceAll('{{CONTENT}}', content);
  if (html.includes('{{')) throw new Error('Unresolved layout placeholder for ' + out);
  const banner = '<!-- Generated by scripts/build.mjs from src/pages/' + src + '. Edit the source, then npm run site:build. -->\n';
  fs.writeFileSync(path.join(root, out), banner + html);
  process.stdout.write('wrote ' + out + '\n');
}

let home = read('src/home-standalone.html').trim();
home = home.replaceAll('{{videos}}', videosAll).replaceAll('{{HEADER}}', header).replaceAll('{{FOOTER}}', footer);
if (home.includes('{{')) throw new Error('Unresolved placeholder in home-standalone.html');
fs.writeFileSync(path.join(root, 'index.html'), '<!-- Generated by scripts/build.mjs from src/home-standalone.html. Edit the source, then npm run site:build. -->\n' + home + '\n');
process.stdout.write('wrote index.html\n');
