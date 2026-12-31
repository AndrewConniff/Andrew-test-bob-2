---
layout: default
title: "Hotel Schedule Variance Review"
---

# Hotel Schedule Variance Review

Coach navigation: [solution](solution-overview.md), [deployment](deployment-guide.md),
and [Finale](Instructions/hospitality-travel/99-finale.md).
This guide is publicly accessible. Private access notes are distributed separately.

Build one agent through three core pages, then choose two optional bonus increments.
Allocate 10 minutes to kickoff, 150 minutes to the four pages and 20 minutes to wrap-up.
Start with [access and supplied support](README.md) and [lab files](Allfiles/README.md).

{% assign instruction_pages = site.pages | where_exp: "item", "item.path contains 'Instructions/'" | sort: "path" %}

{% for item in instruction_pages %}
{% if item.lab and item.lab.islab %}

- [{{ item.lab.title }}]({{ item.url | relative_url }}) — {{ item.lab.duration }}

{% endif %}
{% endfor %}
