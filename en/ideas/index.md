---
layout: seccion
title: Ideas
ref: ideas
seccion: ideas
description: "Reflections on philosophy, psychology, uncertainty and learning."
intro: "I’m drawn to ideas that make us think twice. Here I gather reflections on philosophy, psychology, uncertainty, learning, and the questions that come up between one reading and the next. It isn’t a collection of final answers, but a place to explore."
---
<div class="retratos-ideas" markdown="0">
  <figure class="figura">
    <img src="{{ '/assets/img/nietzsche-mural.webp' | relative_url }}" alt="Mural portrait of Friedrich Nietzsche with his signature mustache" width="540" height="720" loading="lazy" decoding="async">
    <figcaption>Friedrich Nietzsche</figcaption>
  </figure>
  <figure class="figura">
    <img src="{{ '/assets/img/schopenhauer-mural.webp' | relative_url }}" alt="Mural portrait of Arthur Schopenhauer with his tousled white hair" width="540" height="720" loading="lazy" decoding="async">
    <figcaption>Arthur Schopenhauer</figcaption>
  </figure>
</div>

{%- assign colecciones_ideas = "" | split: "" %}
{%- for par in site.data.colecciones %}{% if par[1].seccion == page.seccion %}{% assign colecciones_ideas = colecciones_ideas | push: par %}{% endif %}{% endfor %}
{%- if colecciones_ideas.size > 0 %}
<section class="colecciones" aria-labelledby="colecciones-titulo">
  <h2 id="colecciones-titulo" class="bloque-titulo">Collections</h2>
  <ul class="colecciones-lista">
    {%- for par in colecciones_ideas %}
    {%- assign total = site.posts | where: "coleccion", par[0] | where: "lang", "en" | size %}
    <li><a href="{{ par[1].url_en | default: par[1].url | relative_url }}">{{ par[1].titulo_en | default: par[1].titulo }}</a> <span>· {{ total }} {% if total == 1 %}entry{% else %}entries{% endif %}</span></li>
    {%- endfor %}
  </ul>
</section>
{%- endif %}
