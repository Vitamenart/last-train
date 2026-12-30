// МЕСТА В ВАГОНАХ. Одна таблица на всё: по ней стоят диваны снаружи и внутри, и по ней же рассажены люди.
// Диваны стоят парами друг напротив друга, между ними столик. x вперёд к паровозу, z вбок
export const BAYS={2:[3.22,-2.02],3:[3.19,.55,-2.09]}, GAP=.965, SOFA_Z=.86, SEAT_Y=1.73, ARM={x:-4.7,z:.82,y:1.76}; // середины купе каждого вагона, подобраны так, чтобы головы приходились на окна; GAP от столика до дивана; кресла у заднего окна
// r вагон, a куда смотрит сидящий (0 вперёд), s сторона, face номер места напротив
export const SEATS=[]; for(const r of [2,3]) for(const X of BAYS[r]) for(const s of [-1,1]){ const n=SEATS.length; SEATS.push({r,x:X-GAP+.06,y:SEAT_Y,z:s*SOFA_Z,a:0,s,face:n+1},{r,x:X+GAP-.06,y:SEAT_Y,z:s*SOFA_Z,a:Math.PI,s,face:n}); }
{ const n=SEATS.length; for(const s of [-1,1]) SEATS.push({r:3,x:ARM.x-.06,y:ARM.y,z:s*ARM.z,a:Math.PI,s,face:s<0?n+1:n,back:1}); }
export const PXS=.066, ROOM=18; // размер точки у сидящих, в метрах; больше стольких в поезд не садится, чтобы всегда были свободные места
