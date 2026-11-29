import { prisma } from '../lib/prisma.js';

/**
 * Resolves an existing Hostel -> Block -> Floor -> Room record or creates missing
 * hierarchy nodes in discrete pooled queries (avoiding interactive transaction timeouts
 * over pooled remote connections).
 */
export async function resolveOrCreateRoom(rawBlockName: string, rawRoomNum: string) {
  const blockName = rawBlockName.trim();
  const roomNum = rawRoomNum.trim();
  const floorNum = Number.parseInt(roomNum.replace(/\D/g, '').charAt(0), 10) || 1;

  const existingRoom = await prisma.room.findFirst({
    where: {
      roomNum,
      floor: {
        floorNum,
        block: { name: blockName },
      },
    },
    select: { id: true },
  });

  if (existingRoom) {
    return { roomId: existingRoom.id, floorNum };
  }

  let hostel = await prisma.hostel.findFirst({ orderBy: { id: 'asc' } });
  if (!hostel) {
    hostel = await prisma.hostel.create({
      data: { name: 'Campus Hostel', code: 'CAMPUS' },
    });
  }

  let block = await prisma.block.findFirst({
    where: { hostelId: hostel.id, name: blockName },
  });
  if (!block) {
    block = await prisma.block.create({
      data: { hostelId: hostel.id, name: blockName },
    });
  }

  let floor = await prisma.floor.findFirst({
    where: { blockId: block.id, floorNum },
  });
  if (!floor) {
    floor = await prisma.floor.create({
      data: { blockId: block.id, floorNum },
    });
  }

  const room = await prisma.room.create({
    data: { floorId: floor.id, roomNum },
  });

  return { roomId: room.id, floorNum };
}
