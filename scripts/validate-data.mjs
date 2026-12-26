import { readFile, readdir, stat } from 'node:fs/promises';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const errors = [];
const checkedAssets = new Set();
const fail = (message) => errors.push(message);
const isText = (value) => typeof value === 'string' && value.trim().length > 0;
const hasArabicText = (value) => isText(value) && /\p{Script=Arabic}/u.test(value);

async function jsonFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const lists = await Promise.all(entries.map(async (entry) => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return jsonFiles(path);
    return entry.isFile() && entry.name.endsWith('.json') ? [path] : [];
  }));
  return lists.flat();
}

async function checkAsset(value, label) {
  const path = resolve(root, 'public', value.replace(/^\/+/, ''));
  if (!path.startsWith(resolve(root, 'public') + sep)) {
    fail(`${label}: public path escapes public/`);
    return;
  }
  if (checkedAssets.has(path)) return;
  checkedAssets.add(path);
  try {
    if (!(await stat(path)).isFile()) fail(`${label}: not a file (${value})`);
  } catch {
    fail(`${label}: asset missing (${value})`);
  }
}

async function walk(value, label) {
  if (Array.isArray(value)) {
    const ids = new Set();
    for (const [index, item] of value.entries()) {
      if (item && typeof item === 'object' && 'id' in item) {
        if (!isText(item.id)) fail(`${label}[${index}]: ID must be nonempty text`);
        else if (ids.has(item.id)) fail(`${label}: duplicate ID ${item.id}`);
        else ids.add(item.id);
      }
      await walk(item, `${label}[${index}]`);
    }
  } else if (value && typeof value === 'object') {
    for (const [key, child] of Object.entries(value)) {
      const childLabel = `${label}.${key}`;
      if (typeof child === 'string' && child.startsWith('/') && !child.startsWith('//')) {
        await checkAsset(child, childLabel);
      }
      if (typeof child === 'string' && /^https?:\/\//.test(child)) {
        try {
          const url = new URL(child);
          if (url.protocol !== 'https:') fail(`${childLabel}: use HTTPS`);
          if (url.username || url.password) fail(`${childLabel}: URL contains credentials`);
          if ([...url.searchParams.keys()].some((name) => /token|secret|password|api.?key/i.test(name))) {
            fail(`${childLabel}: URL contains a sensitive query parameter`);
          }
        } catch { fail(`${childLabel}: invalid URL`); }
      }
      await walk(child, childLabel);
    }
  }
}

const files = [...await jsonFiles(join(root, 'data')), ...await jsonFiles(join(root, 'public'))];
const documents = new Map();
for (const file of files) {
  const name = relative(root, file);
  try {
    const document = JSON.parse(await readFile(file, 'utf8'));
    documents.set(name, document);
    await walk(document, name);
  } catch (error) { fail(`${name}: ${error.message}`); }
}
const required = ['profile', 'cv', 'projects', 'skills', 'work-timeline', 'activity-timeline', 'education', 'social-links', 'categories', 'sources', 'services', 'domains', 'testimonials', 'portfolio-context', 'arabic', 'process', 'roles'];
for (const name of required) if (!documents.has(`data/${name}.json`)) fail(`Required data/${name}.json is missing or invalid`);
const get = (name) => documents.get(`data/${name}.json`);
const projectItems = get('projects')?.items ?? [];
const roles = get('work-timeline')?.items ?? [];
const projectIds = new Set(projectItems.map((item) => item.id));
const skillIds = new Set((get('skills')?.items ?? []).map((item) => item.id));
const sourceIds = new Set((get('sources')?.items ?? []).map((item) => item.id));

// Explicitly reviewed PUBLIC repositories. Additions require a fresh visibility check.
// A `visibility: public` claim alone must not accidentally expose a private URL.
const publicRepositories = new Set([
  'https://github.com/yousefsalah14/evaaz-waicy-landing',
  'https://github.com/yousefsalah14/EvaazPollFront',
  'https://github.com/yousefsalah14/food-ordering-front',
  'https://github.com/yousefsalah14/food-ordering-backend',
  'https://github.com/yousefsalah14/chatapp-frontend',
  'https://github.com/yousefsalah14/chatApp-backend',
  'https://github.com/yousefsalah14/e-commerce-Frontend-',
  'https://github.com/yousefsalah14/E-commerce-Backend-',
  'https://github.com/yousefsalah14/studgo',
  'https://github.com/yousefsalah14/jobSearch',
  'https://github.com/yousefsalah14/jobSearch-front',
]);

function checkReferences(value, label) {
  if (Array.isArray(value)) value.forEach((item, index) => checkReferences(item, `${label}[${index}]`));
  else if (value && typeof value === 'object') {
    for (const [key, child] of Object.entries(value)) {
      if (['project_ids', 'selected_project_ids'].includes(key) && Array.isArray(child)) {
        child.forEach((id) => { if (!projectIds.has(id)) fail(`${label}.${key}: unknown project ${id}`); });
      }
      if (['preview_skill_ids', 'skill_ids'].includes(key) && Array.isArray(child)) {
        child.forEach((id) => { if (!skillIds.has(id)) fail(`${label}.${key}: unknown skill ${id}`); });
      }
      if (key === 'source_ids' && Array.isArray(child)) {
        child.forEach((id) => { if (!sourceIds.has(id)) fail(`${label}.${key}: unknown source ${id}`); });
      }
      if (key === 'repositories' && Array.isArray(child)) {
        child.forEach((repository) => {
          if (repository.visibility !== 'public' || !publicRepositories.has(repository.url)) {
            fail(`${label}.repositories: repository is not on the reviewed public allowlist`);
          }
        });
      }
      checkReferences(child, `${label}.${key}`);
    }
  }
}
for (const [name, document] of documents) checkReferences(document, name);

for (const project of projectItems) {
  const label = `Project ${project.id}`;
  if (!isText(project.name) || !isText(project.description)) fail(`${label}: name and description are required`);
  if (project.tier === 'featured' && !isText(project.seo_description)) fail(`${label}.seo_description: English search description required`);
  if (project.tier === 'featured' && !isText(project.summary)) fail(`${label}.summary: English gallery summary required`);
  if (!Object.hasOwn(project, 'production_url')) fail(`${label}: production_url must be explicit (URL or null)`);
  else if (project.production_url !== null && !/^https:\/\//.test(project.production_url)) fail(`${label}: invalid production URL`);
  if (!Array.isArray(project.screenshots)) fail(`${label}: screenshots must be an array, even when empty`);
  if (!project.production_url && !project.screenshots?.length && !project.repositories?.length) {
    fail(`${label}: needs a production link, screenshot or verified public source link`);
  }
  for (const screenshot of project.screenshots ?? []) {
    if (screenshot.visibility !== 'public') fail(`${label}: non-public screenshot`);
    if (!isText(screenshot.path) || !isText(screenshot.caption) || !isText(screenshot.kind)) fail(`${label}: screenshot path, caption and kind required`);
  }
  if (project.cover_image && !project.screenshots?.some((image) => image.path === project.cover_image)) fail(`${label}: cover image is absent from screenshots`);
}

for (const role of roles) {
  const totals = role.confidential_project_totals;
  if (totals !== undefined && ![totals?.production_projects, totals?.additional_clients].every(
    (count) => Number.isSafeInteger(count) && count >= 0,
  )) {
    fail(`Work entry ${role.id}: confidential project and client counts must be nonnegative integers`);
  }
}

for (const testimonial of get('testimonials')?.items ?? []) {
  const label = `Testimonial ${testimonial.id}`;
  if (testimonial.verified !== true || testimonial.attribution_consent !== true || !isText(testimonial.author_name) || !isText(testimonial.source_reference)) {
    fail(`${label}: verification, permission and attribution evidence are required`);
  }

  const { video, quote, original_language: originalLanguage } = testimonial;
  if (originalLanguage !== undefined && (video || !['en', 'ar'].includes(originalLanguage))) {
    fail(`${label}: original_language must be en or ar for a written testimonial`);
  }
  if (video) {
    if (quote !== null || !/^\/(?!\/).+\.mp4$/.test(video.path) || !/^\/(?!\/).+/.test(video.poster)) {
      fail(`${label}: video requires a local MP4 and poster with a null quote`);
    }
    if (![video.width, video.height, video.duration_seconds].every((value) => Number.isInteger(value) && value > 0)) {
      fail(`${label}: video dimensions and duration must be positive integers`);
    }
    if (video.captions && (!/^\/(?!\/).+\.vtt$/.test(video.captions.path) || !isText(video.captions.language) || !isText(video.captions.label))) {
      fail(`${label}: captions require a local WebVTT file, language and label`);
    }
  } else if (!isText(quote)) {
    fail(`${label}: a written quote or video is required`);
  }
}
for (const section of get('portfolio-context')?.planned_sections ?? []) {
  for (const file of section.data_files ?? []) if (!documents.has(`data/${file}`)) fail(`Context section ${section.id}: missing ${file}`);
}
for (const { id } of get('portfolio-context')?.navigation ?? []) {
  if (!isText(get('drive')?.en?.[id]) || !hasArabicText(get('drive')?.ar?.[id])) {
    fail(`Drive station ${id} needs a character introduction in both languages`);
  }
}

function checkTranslation(source, translated, label) {
  const valid = Array.isArray(source)
    ? Array.isArray(translated) && translated.length === source.length && translated.every(isText)
    : source === null ? translated === null : isText(translated);
  if (!valid) fail(`${label}: missing or incomplete Arabic translation`);
}

function checkTranslatedFields(source, translation, fields, label) {
  for (const field of fields) checkTranslation(source?.[field], translation?.[field], `${label}.${field}`);
}

if (!isText(get('profile')?.seo_description)) fail('profile.seo_description: English description required');
const profile = get('profile');
const cv = get('cv');
if (cv && profile) {
  if (!isText(profile.contacts?.portfolio) || cv.person?.contacts?.portfolio !== profile.contacts.portfolio) {
    fail('CV and profile must use the same portfolio URL');
  }
  if (profile.cv?.pdf !== cv.files?.pdf || profile.cv?.editable_source !== cv.files?.editable) {
    fail('CV and profile document paths must match');
  }
}
const portrait = get('profile')?.portrait;
if (!/^\/(?!\/).+/.test(portrait?.path ?? '') || ![portrait?.width, portrait?.height].every((value) => Number.isInteger(value) && value > 0)) {
  fail('profile.portrait: a local image with positive dimensions is required');
}
if (!isText(get('profile')?.portrait_alt)) fail('profile.portrait_alt: English image description required');
const arabic = get('arabic');
if (arabic) {
  checkTranslatedFields(get('profile'), arabic.profile, ['name', 'display_name', 'headline', 'bio', 'portrait_alt', 'interests'], 'profile');
  if (!hasArabicText(arabic.profile?.title)) fail('profile.title: Arabic role required');
  if (!hasArabicText(arabic.profile?.seo_description)) fail('profile.seo_description: Arabic search description required');
  const greeting = get('portfolio-context')?.design_direction?.character?.greeting?.message;
  checkTranslation(greeting, arabic.profile?.greeting, 'profile.greeting');
  checkTranslatedFields(get('profile')?.location, arabic.profile?.location, ['city', 'country'], 'profile.location');
  const languages = get('profile')?.languages ?? [];
  if (!Array.isArray(arabic.profile?.languages) || arabic.profile.languages.length !== languages.length) {
    fail('profile.languages: Arabic names and levels required');
  } else {
    languages.forEach((language, index) => checkTranslatedFields(language, arabic.profile.languages[index], ['name', 'level'], `profile.languages[${index}]`));
  }

  for (const project of projectItems.filter(({ tier }) => tier === 'featured')) {
    const translation = arabic.projects?.[project.id];
    checkTranslatedFields(project, translation, ['name', 'category', 'summary', 'description', 'contribution', 'production_note', 'capabilities'], `projects.${project.id}`);
    if (!hasArabicText(translation?.seo_description)) fail(`projects.${project.id}.seo_description: Arabic search description required`);
    for (const image of project.screenshots ?? []) {
      checkTranslation(image.caption, translation?.captions?.[image.path], `projects.${project.id} ${image.path}`);
    }
  }

  for (const [group, translations] of [['projects', arabic.project_categories], ['skills', arabic.skill_categories]]) {
    for (const { id, label } of get('categories')?.[group] ?? []) {
      checkTranslation(label, translations?.[id], `${group} category ${id}`);
    }
  }

  for (const tool of get('skills')?.items ?? []) {
    if (!isText(tool.use) || !hasArabicText(arabic.skill_uses?.[tool.id])) {
      fail(`skills.${tool.id}: a short explanation is required in both languages`);
    }
  }

  const workflow = get('process');
  checkTranslatedFields(workflow, arabic.process, ['title', 'next'], 'process');
  if (workflow?.steps?.length !== 5 || arabic.process?.steps?.length !== 5) fail('Five process steps are required in each language');
  for (const [index, step] of (workflow?.steps ?? []).entries()) {
    const fields = ['title', 'body', 'result'];
    for (const key of fields) if (!isText(step[key])) fail(`process.steps[${index}].${key}: English text required`);
    checkTranslatedFields(step, arabic.process?.steps?.[index], fields, `process.steps[${index}]`);
  }

  const services = get('services');
  checkTranslatedFields(services, arabic.services, ['label', 'intro'], 'services');
  for (const item of services?.items ?? []) {
    checkTranslatedFields(item, arabic.services?.items?.[item.id], ['title', 'summary', 'deliverables'], `services.${item.id}`);
  }

  const opportunities = get('roles');
  const translated = arabic.roles;
  for (const key of ['heading', 'contact']) {
    if (!isText(opportunities?.[key]) || !hasArabicText(translated?.[key])) fail(`roles.${key}: English and Arabic text required`);
  }
  const roleIds = new Set();
  if (!opportunities?.groups?.length) fail('roles: missing groups');
  for (const group of opportunities?.groups ?? []) {
    if (!isText(group.label) || !hasArabicText(translated?.groups?.[group.id]) || !group.items?.length) {
      fail(`roles.${group.id}: group needs translated labels and at least one role`);
    }
    for (const item of group.items ?? []) {
      if (roleIds.has(item.id)) fail(`roles: duplicate role ${item.id}`);
      roleIds.add(item.id);
      for (const key of ['title', 'summary']) {
        if (!isText(item[key]) || !hasArabicText(translated?.items?.[item.id]?.[key])) {
          fail(`roles.${item.id}.${key}: English and Arabic text required`);
        }
      }
    }
  }

  const activities = get('activity-timeline')?.items ?? [];
  const sourceLabels = new Map((get('sources')?.items ?? []).map(({ id, label }) => [id, label]));
  for (const role of roles) {
    checkTranslatedFields(role, arabic.work?.[role.id], ['role', 'summary', 'company_description'], `work.${role.id}`);
    for (const program of role.programs ?? []) {
      const translation = arabic.programs?.[program.id];
      checkTranslatedFields(program, translation, ['role', 'features'], `programs.${program.id}`);
      checkTranslation(program.highlights.map(({ text }) => text), translation?.highlights, `programs.${program.id}.highlights`);
      for (const id of new Set(program.highlights.flatMap(({ source_ids }) => source_ids))) {
        checkTranslation(sourceLabels.get(id), arabic.source_labels?.[id], `source_labels.${id}`);
      }
    }
  }
  for (const activity of activities) {
    checkTranslatedFields(activity, arabic.activities?.[activity.id], ['title', 'summary'], `activities.${activity.id}`);
  }
  for (const item of [...roles, ...activities]) {
    for (const image of item.gallery ?? []) {
      checkTranslation(image.caption, arabic.experience_captions?.[image.path], `experience_captions ${image.path}`);
    }
  }
  for (const study of get('education')?.items ?? []) {
    checkTranslatedFields(study, arabic.education?.[study.id], ['institution', 'degree', 'faculty', 'grade'], `education.${study.id}`);
  }
  for (const testimonial of get('testimonials')?.items ?? []) {
    const source = { role: testimonial.author_role, quote: testimonial.quote };
    const translation = arabic.testimonials?.[testimonial.id];
    checkTranslatedFields(source, translation, ['role', 'quote'], `testimonials.${testimonial.id}`);
    if (translation?.name !== undefined && !hasArabicText(translation.name)) {
      fail(`testimonials.${testimonial.id}.name: Arabic display name required`);
    }
  }
}

if (errors.length) {
  console.error(`Data validation failed (${errors.length}):\n${errors.map((error) => `- ${error}`).join('\n')}`);
  process.exitCode = 1;
} else {
  console.log(`Data valid: ${documents.size} JSON files, ${projectItems.length} projects, ${checkedAssets.size} public assets. IDs, references, URLs, testimonial policy and Arabic translations checked.`);
}
