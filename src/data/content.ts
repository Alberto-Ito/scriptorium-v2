export type Card = { title:string; image:string; excerpt?:string; href?:string; category?:string };
export const issues: Card[] = [
  ['Scriptorium n44 – 2025','scriptorium_0442_pages-to-jpg-0001-scaled.jpg'],['Scriptorium n43 – 2025','scriptorium_043-scaled.jpg'],['Scriptorium n42 – 2025','scriptorium_042-scaled.jpg'],['Scriptorium n41 – 2024','scriptorium_041-scaled.jpg'],['Scriptorium n40 – 2024','scriptorium_040-scaled.jpg'],['Scriptorium n39 – 2024','scriptorium_039-scaled.jpg'],['Scriptorium n38 – 2024','scriptorium_038-scaled.jpg'],['Scriptorium n37 – 2023','scriptorium_037-scaled.jpg']
].map(([title,image])=>({title,image:`/assets/images/${image}`,category:'Scriptorium'}));
export const articles: Card[] = [
 ['La Mujer India en la Edad Media: de casa al reino','Codex-Manesse-fl.-316v.-auch-Grose-Heidelberger-Liederhandschrift-900x506.jpeg'],
 ['Necromancia: el deseo de la comunicación con los muertos durante la Plena Edad Media.','Captura-de-pantalla-2026-01-06-092305-900x506.jpg'],
 ['Emblemas asturianos para la propaganda episcopal: la Cruz de la Victoria y la Cruz de los Ángeles','1-Cristo-entronizado-en-la-iglesia-de-San-Sernin-900x506.jpg'],
 ['La iconografía de la genealogía de Jesús en la catedral de Notre-Dame de Chartres','Fig02_Arbol-de-Jese-NDChartres-900x506.png'],
 ['“Las figuras femeninas en el Waltharius. Un abordaje sensorial posible”.','f0de51ef-5f60-4162-9917-70ec8d602b4c-900x506.jpg'],
 ['Una no tan “obediente hija”. Isabel de Castilla frente a Enrique IV de Castilla (1469)','800px-Juan_de_Flandes_-_Isabel_la_Catolica_Palacio_Real_Madrid_1500-04._Oleo_sobre_tabla_63_x_55_cm-900x506.jpg'],
 ['La construcción de las femeninidades y masculinidades en El roman de Flamenca','Breviari-dAmor-de-Matfre-Ermengaud-escrita-entre-1288-y-1292-900x506.jpg'],
 ['Mujeres silenciadas de la Edad Media. Trótula de Salerno y las Mulieres Salernitanae','CRONICON-LETRA-CAPITULAR-DON-PELAYO-REY-VISIGODO-Y-SUS-EJERCITO-S-XII-MINIATURA-ROMANICA-MS2805-F23.-Location-BIBLIOTECA-NACIONAL-COLECCION-MADRID-900x506.jpg']
].map(([title,image])=>({title,image:`/assets/images/${image}`,category:'Artículos'}));
export const oldArticles: Card[] = [
 ['Isenhart','CONQUEST.jpg'],['Manual de Historia Medieval. Siglos III a XV','978-950-863-234-0-900x506.png'],['San Blas: Una veneración sin fronteras','SVETI_VLAHO_-_KORICA_-_ENG-900x506.jpg'],['La Edad Media en capítulos. Panorama introductorio a los estudios medievales','La-edad-media-Rigueiro-Avila-900x506.jpg'],['La Edad Media. Selección de Cronologías, mapas, documentos y fuentes para el análisis y comprensión del período medieval','La-edad-media-Rigueiro-Avila-900x506.jpg']
].map(([title,image])=>({title,image:`/assets/images/${image}`,category:'Artículos'}));
export const reviews: Card[] = [
 ['Héroes medievales en espejo. Personajes históricos y literarios de la Edad Media','Reseña-Héroes-antiguos-Tapa-libro.jpg'],['Espejo sin héroes. Personajes marginales en la literatura medieval.','Libro-Espejo-sin-heroes.-Personajes-marginales-en-la-literatura-medieval.png'],['La ciudad y la fiesta: Cultura de la representación en la sociedad medieval','La-ciudad-y-la-fiesta.jpg'],['Medicina Antigua. De Homero a la Peste Negra','Portada-1.jpg'],['Entre el Cielo y la Tierra. El papel de los eclesiásticos en los círculos de poder','Portada-del-libro-Entre-el-Cielo-y-la-Tierra.-El-papel-de-los-eclesiasticos-en-los-circulos-de-poder-en-los-reinos-ibericos-1369-1504-1.jpg'],['Los Intelectuales en la Edad Media de Jacques Le Goff','Los-intelectuales-en-la-Edad-Media.jpg'],['Los Reyes Taumaturgos de Marc Bloch','Los-retes-taumaturgos.jpg']
].map(([title,image])=>({title,image:`/assets/images/${image}`,category:'Reseñas de Libros'}));
