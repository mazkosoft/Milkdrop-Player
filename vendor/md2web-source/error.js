/*
 * MilkDrop 2 Web (md2web)
 * Derived from the Geiss HDR framework (https://www.geisswerks.com/geiss_hdr/).
 * Copyright (c) 2026 Ryan Geiss.
 * Modified for MilkDrop 2 Web.
 *
 * Licensed under the Apache License, Version 2.0. See LICENSE.txt.
 * See NOTICE.txt for attribution and the Geiss HDR naming and branding notice.
 * See OUTPUTS.txt for permissions covering generated images and video.
 */

export function ShowError(text) {
	console.log(text);
  const el = document.getElementById("fatal_overlay");
  el.textContent = text;
  el.classList.add("show");
}

export function HideError() {
  document.getElementById("fatal_overlay")?.remove();
}
