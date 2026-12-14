---
layout: seccion
title: Ideas
ref: ideas   # misma "ref" que su versión en inglés (en/)
seccion: ideas
intro: "Me interesan las ideas que nos obligan a pensar dos veces. Aquí reúno reflexiones sobre filosofía, psicología, incertidumbre, aprendizaje y las preguntas que aparecen entre una lectura y otra. No es una colección de respuestas definitivas, sino un lugar para explorar."
---
<div class="retratos-ideas" markdown="0">
  <figure class="figura">
    <img src="{{ '/assets/img/nietzsche-mural.webp' | relative_url }}" alt="Retrato mural de Friedrich Nietzsche con su bigote característico" width="540" height="720" loading="lazy" decoding="async">
    <figcaption>Friedrich Nietzsche</figcaption>
  </figure>
  <figure class="figura">
    <img src="{{ '/assets/img/schopenhauer-mural.webp' | relative_url }}" alt="Retrato mural de Arthur Schopenhauer con el cabello blanco alborotado" width="540" height="720" loading="lazy" decoding="async">
    <figcaption>Arthur Schopenhauer</figcaption>
  </figure>
</div>

{%- assign colecciones_ideas = "" | split: "" %}
{%- for par in site.data.colecciones %}{% if par[1].seccion == page.seccion %}{% assign colecciones_ideas = colecciones_ideas | push: par %}{% endif %}{% endfor %}
{%- if colecciones_ideas.size > 0 %}
<section class="colecciones" aria-labelledby="colecciones-titulo">
  <h2 id="colecciones-titulo" class="bloque-titulo">Colecciones</h2>
  <ul class="colecciones-lista">
    {%- for par in colecciones_ideas %}
    {%- assign total = site.posts | where: "coleccion", par[0] | where_exp: "p", "p.lang != 'en'" | size %}
    <li><a href="{{ par[1].url | relative_url }}">{{ par[1].titulo }}</a> <span>· {{ total }} {% if total == 1 %}entrada{% else %}entradas{% endif %}</span></li>
    {%- endfor %}
  </ul>
</section>
{%- endif %}
