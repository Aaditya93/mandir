// The long dimension of an L-shaped room includes the return beside its toilet or shaft.
// Keep both clear rectangles for area and track the overall spans independently.
export function returnId(id) {
 if (/^w1-(gyan-shala|computer-classroom|knitting-and-weaving-room|playschool)-1$/.test(id)) return id.replace(/-1$/, '-part-beside-the-toilet-1')
 const m = id.match(/^e[012]-(?:female-treatment-([123])-basin-alcove|medical-shop-basin-alcove|dressing-and-basin-treatment-([1-4])|doctors-([1-4])-vestibule)-1$/)
 if (m) return id.slice(0, 2) + '-basin-alcove-end-beside-the-shaft-' + (m[1] || m[2] || m[3] || 4)
}

