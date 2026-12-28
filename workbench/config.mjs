export const config={
  "slug": "docstride",
  "fields": [
    {
      "id": "people",
      "label": "Recipient records",
      "value": "[{\"name\":\"Mira\",\"project\":\"Atlas\",\"due\":\"18 June\"},{\"name\":\"Leo\",\"project\":\"Field notes\",\"due\":\"21 June\"}]",
      "kind": "text",
      "rows": 4
    },
    {
      "id": "template",
      "label": "Letter template",
      "value": "Update for {{name}}\nHello {{name}},\nYour {{project}} review is scheduled for {{due}}.\nThank you.",
      "kind": "text",
      "rows": 6
    }
  ]
}
