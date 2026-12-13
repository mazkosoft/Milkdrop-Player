/*
 * MilkDrop 2 Web (md2web)
 * Copyright (c) 2026 Ryan Geiss.
 * Licensed under the Apache License, Version 2.0. See LICENSE.txt.
 */

const kBadSubstrings = [
  'fuck', 'fucvk', 'fukc', 'phuck', 'phuk', 'phuq', 'fuq', 'fck',
  'shit', 'schite', 'bitch', 'bastard', 'cunt', 'asshole', 'asswipe',
  'dumbass', 'butthole', 'bellend', 'douche',
  'dick', 'pussy', 'pussies', 'pussied', 'penis', 'penile', 'peniles',
  'vagina', 'clit', 'boob', 'nipple', 'orgasm', 'porn', 'dildo', 'masturb',
  'blowjob', 'handjob', 'footjob', 'fingerbang', 'schlong', 'jizz',
  'sperm', 'ejacul', 'bukkake', 'hentai', 'milf', 'queef', 'queaf',
  'spooge', 'felch', 'coitus', 'copulat', 'sodom', 'incest', 'molest',
  'beastial', 'brothel', 'prostitut', 'whore', 'whorish', 'slut', 'horny',
  'erotic', 'phallic', 'faggot', 'nigga', 'nigger', 'shemale', 'tranny',
  'retard', 'mongoloid', 'piss', 'poop', 'fecal', 'rectum', 'defec',
  'urinat', 'caralho', 'cao ni ma', 'blow job', 'hand job', 'jerk off',
  'ass wipe', 'sex toy', 'satan'
];

const kBadWords = [
  'ass', 'asses', 'asss', 'anal', 'anally', 'aenal', 'anus', 'arse',
  'cock', 'cocks', 'kock', 'cocksuck', 'cum', 'cums', 'cumming', 'cumblast',
  'tit', 'tits', 'titty', 'titties', 'tiddy', 'rape', 'raped', 'rapes',
  'rapist', 'sex', 'sexual', 'sexually', 'fag', 'fags', 'fagging',
  'gook', 'negro', 'pedo', 'semen', 'orgy', 'wanker', 'wankery', 'prick',
  'muff', 'pubes', 'pubic', 'fap', 'boner', 'erection', 'rectal',
  'fuk', 'fukn', 'fukabout', 'fukaboot', 'fukedupness',
  'fux', 'fuxdup', 'shat', 'azz', 'goddamn', 'puta',
  //'fart', 'farts', 'turd', 'turds', 'damn', 'damned', 
];

function escape_regex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function build_pattern(words) {
  return [...words].sort((a, b) => b.length - a.length).map(escape_regex).join('|');
}

// Match against the original text in one pass so masking cannot create new word boundaries.
const kBadRegex = new RegExp(
  '(?:' + build_pattern(kBadSubstrings) + ')|(?<!\\p{L})(?:' +
  build_pattern(kBadWords) + ')(?!\\p{L})', 'giu'
);

export function filter_preset_name(name) {
  return name.replace(kBadRegex, match => '*'.repeat(match.length));
}
