/**
 * WinCloud PMS OpenTravel Alliance (OTA 2003/05) XML Service
 * Compliant with WinCloud PMS Channel Manager & Direct ARI Interface Spec
 * 
 * Handled XML Specifications:
 * 7. Room Inventory Update: OTA_HotelInvCountNotifRQ & OTA_HotelInvCountNotifRS
 * 8. Rate Update: OTA_HotelRateAmountNotifRQ & OTA_HotelRateAmountNotifRS
 * 9. New Reservations: OTA_HotelResNotifRQ & OTA_HotelResNotifRS
 * 10. Amend Reservations: OTA_HotelResModifyNotifRQ & OTA_HotelResModifyNotifRS
 * 11. Reservation Cancellation: OTA_CancelRQ & OTA_CancelRS
 */

import { BookingRecord, HotelContact, PmsApiConfig, RoomType } from '../types';

export interface OtaInventoryItem {
  invTypeCode: string; // e.g. "DLX-TWN", "LUX-STE"
  start: string;       // YYYY-MM-DD
  end: string;         // YYYY-MM-DD
  count: number;       // available count
}

export interface OtaRateMessageItem {
  invTypeCode: string;
  ratePlanCode: string; // e.g. "EP", "CP", "MAP"
  start: string;        // YYYY-MM-DD
  end: string;          // YYYY-MM-DD
  days?: {
    mon?: boolean;
    tue?: boolean;
    wed?: boolean;
    thu?: boolean;
    fri?: boolean;
    sat?: boolean;
    sun?: boolean;
  };
  currencyCode?: string;
  baseByGuests: {
    guestCount: number; // 1, 2, 3, 4
    amountBeforeTax: number;
  }[];
  additionalGuests?: {
    ageQualifyingCode: '10' | '8' | '7'; // 10=Adult, 8=Child, 7=Infant
    amount: number;
  }[];
}

export interface OtaParsedReservation {
  echoToken: string;
  timestamp: string;
  resStatus: string;
  createDateTime: string;
  channelManagerId: string;
  bookingChannel: string;
  hotelCode: string;
  hotelName: string;
  ratePlanCode: string;
  roomTypeCode: string;
  roomName?: string;
  numberOfUnits: number;
  adultsCount: number;
  childrenCount: number;
  checkIn: string;
  checkOut: string;
  rates: { effectiveDate: string; amountBeforeTax: number; amountAfterTax: number; currencyCode: string }[];
  totalBeforeTax: number;
  totalAfterTax: number;
  currencyCode: string;
  depositAmount?: number;
  specialRequests?: string;
  guestProfile: {
    id?: string;
    title: string;
    givenName: string;
    surname: string;
    phone: string;
    email: string;
    addressLine?: string;
    cityName?: string;
    countryName?: string;
    postalCode?: string;
  };
  paymentCard?: {
    cardCode?: string;
    cardHolderName?: string;
    cardType?: string;
    cardNumberMasked?: string;
    expireDate?: string;
  };
}

export interface OtaParsedCancel {
  echoToken: string;
  timestamp: string;
  cancelType: string;
  channelReservationId: string;
  givenName: string;
  surname?: string;
  checkIn?: string;
  checkOut?: string;
  hotelCode: string;
  hotelName?: string;
}

// Generate unique sequential or timestamped echo token
export function generateEchoToken(prefix: string = 'EC'): string {
  return `${prefix}${Date.now().toString().slice(-8)}`;
}

// Helper to escape XML special chars
export function escapeXml(unsafe: string | number | undefined | null): string {
  if (unsafe === undefined || unsafe === null) return '';
  return String(unsafe)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

// Simple XML tag/attr extractor
export function getAttr(xml: string, attrName: string): string | null {
  const regex = new RegExp(`${attrName}=["']([^"']*)["']`, 'i');
  const match = xml.match(regex);
  return match ? match[1] : null;
}

export function getTagContent(xml: string, tagName: string): string | null {
  const regex = new RegExp(`<${tagName}[^>]*>([\\s\\S]*?)<\\/${tagName}>`, 'i');
  const match = xml.match(regex);
  return match ? match[1].trim() : null;
}

export function getAllTagBlocks(xml: string, tagName: string): string[] {
  const regex = new RegExp(`<${tagName}[^>]*>[\\s\\S]*?<\\/${tagName}>|<${tagName}[^>]*\\/>`, 'gi');
  return xml.match(regex) || [];
}

// ==========================================
// 7. ROOM INVENTORY UPDATE (OTA_HotelInvCountNotifRQ & RS)
// ==========================================

export function buildInventoryUpdateXml(params: {
  echoToken?: string;
  timestamp?: string;
  target?: 'Production' | 'Test';
  requestorId?: string;
  channelId?: string;
  password?: string;
  idContext?: string;
  hotelCode: string;
  hotelName: string;
  inventories: OtaInventoryItem[];
}): string {
  const echoToken = params.echoToken || generateEchoToken('INV');
  const timestamp = params.timestamp || new Date().toISOString();
  const target = params.target || 'Production';
  const requestorId = params.requestorId || params.channelId || 'admin';
  const password = params.password || 'admin';
  const idContext = params.idContext || 'WINCLOUD';
  const hotelCode = params.hotelCode || 'Nat1234';
  const hotelName = params.hotelName || 'Hotel Natanya';

  const inventoryNodes = params.inventories.map(item => `    <Inventory>
      <StatusApplicationControl InvTypeCode="${escapeXml(item.invTypeCode)}" Start="${escapeXml(item.start)}" End="${escapeXml(item.end)}"/>
      <InvCounts>
        <InvCount Count="${escapeXml(item.count)}"/>
      </InvCounts>
    </Inventory>`).join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<OTA_HotelInvCountNotifRQ xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
xmlns:xsd="http://www.w3.org/2001/XMLSchema" xmlns="http://www.opentravel.org/OTA/2003/05"
EchoToken="${escapeXml(echoToken)}" TimeStamp="${escapeXml(timestamp)}" Target="${escapeXml(target)}" Version="1.000">
  <POS>
    <Source>
      <RequestorID ID="${escapeXml(requestorId)}" ID_Context="${escapeXml(idContext)}" MessagePassword="${escapeXml(password)}"/>
    </Source>
  </POS>
  <Inventories HotelCode="${escapeXml(hotelCode)}" HotelName="${escapeXml(hotelName)}">
${inventoryNodes}
  </Inventories>
</OTA_HotelInvCountNotifRQ>`;
}

export function parseInventoryUpdateXml(xml: string): {
  echoToken: string;
  timestamp: string;
  hotelCode: string;
  hotelName: string;
  inventories: OtaInventoryItem[];
} {
  const echoToken = getAttr(xml, 'EchoToken') || generateEchoToken('INVR');
  const timestamp = getAttr(xml, 'TimeStamp') || new Date().toISOString();
  
  const inventoriesTag = xml.match(/<Inventories[^>]*>/i)?.[0] || '';
  const hotelCode = getAttr(inventoriesTag, 'HotelCode') || 'Nat1234';
  const hotelName = getAttr(inventoriesTag, 'HotelName') || 'Hotel Natanya';

  const inventoryBlocks = getAllTagBlocks(xml, 'Inventory');
  const inventories: OtaInventoryItem[] = [];

  for (const block of inventoryBlocks) {
    const statusTag = block.match(/<StatusApplicationControl[^>]*>/i)?.[0] || '';
    const invCountTag = block.match(/<InvCount[^>]*>/i)?.[0] || '';

    const invTypeCode = getAttr(statusTag, 'InvTypeCode') || '';
    const start = getAttr(statusTag, 'Start') || '';
    const end = getAttr(statusTag, 'End') || '';
    const count = parseInt(getAttr(invCountTag, 'Count') || '0', 10);

    if (invTypeCode) {
      inventories.push({ invTypeCode, start, end, count });
    }
  }

  return { echoToken, timestamp, hotelCode, hotelName, inventories };
}

export function buildInventoryUpdateResponseXml(params: {
  echoToken: string;
  timestamp?: string;
  isSuccess: boolean;
  error?: { code?: string; type?: string; status?: string; shortText: string };
}): string {
  const timestamp = params.timestamp || new Date().toISOString();

  if (params.isSuccess) {
    return `<?xml version="1.0" encoding="UTF-8"?>
<OTA_HotelInvCountNotifRS xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
xmlns:xsd="http://www.w3.org/2001/XMLSchema" xmlns="http://www.opentravel.org/OTA/2003/05"
EchoToken="${escapeXml(params.echoToken)}" TimeStamp="${escapeXml(timestamp)}" Version="1.000">
  <Success/>
</OTA_HotelInvCountNotifRS>`;
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<OTA_HotelInvCountNotifRS EchoToken="${escapeXml(params.echoToken)}" TimeStamp="${escapeXml(timestamp)}" Version="1.000">
  <Errors>
    <Error Code="${escapeXml(params.error?.code || 'ERR_INV_01')}" Type="${escapeXml(params.error?.type || 'ProcessingError')}" Status="${escapeXml(params.error?.status || 'Failed')}" ShortText="${escapeXml(params.error?.shortText || 'Inventory update error')}" />
  </Errors>
</OTA_HotelInvCountNotifRS>`;
}

// ==========================================
// 8. RATE UPDATE (OTA_HotelRateAmountNotifRQ & RS)
// ==========================================

export function buildRateUpdateXml(params: {
  echoToken?: string;
  timestamp?: string;
  target?: 'Production' | 'Test';
  requestorId?: string;
  channelId?: string;
  password?: string;
  idContext?: string;
  hotelCode: string;
  hotelName: string;
  rateMessages: OtaRateMessageItem[];
}): string {
  const echoToken = params.echoToken || generateEchoToken('RAT');
  const timestamp = params.timestamp || new Date().toISOString();
  const target = params.target || 'Production';
  const requestorId = params.requestorId || params.channelId || 'admin';
  const password = params.password || 'admin';
  const idContext = params.idContext || 'WINCLOUD';
  const hotelCode = params.hotelCode || 'Nat1234';
  const hotelName = params.hotelName || 'Hotel Natanya';

  const rateMessageBlocks = params.rateMessages.map(msg => {
    const d = msg.days || {};
    const mon = d.mon !== false ? 'true' : 'false';
    const tue = d.tue !== false ? 'true' : 'false';
    const wed = d.wed !== false ? 'true' : 'false';
    const thu = d.thu !== false ? 'true' : 'false';
    const fri = d.fri !== false ? 'true' : 'false';
    const sat = d.sat !== false ? 'true' : 'false';
    const sun = d.sun !== false ? 'true' : 'false';
    const curr = msg.currencyCode || 'INR';

    const baseAmts = msg.baseByGuests.map(bg => 
      `          <BaseByGuestAmt AmountBeforeTax="${escapeXml(bg.amountBeforeTax)}" NumberOfGuests="${escapeXml(bg.guestCount)}"/>`
    ).join('\n');

    const addAmts = (msg.additionalGuests || [
      { ageQualifyingCode: '10' as const, amount: 800 },
      { ageQualifyingCode: '8' as const, amount: 400 }
    ]).map(ag => 
      `          <AdditionalGuestAmount AgeQualifyingCode="${escapeXml(ag.ageQualifyingCode)}" Amount="${escapeXml(ag.amount)}" />`
    ).join('\n');

    return `    <RateAmountMessage>
      <StatusApplicationControl InvTypeCode="${escapeXml(msg.invTypeCode)}" RatePlanCode="${escapeXml(msg.ratePlanCode)}" Start="${escapeXml(msg.start)}" End="${escapeXml(msg.end)}"/>
      <Rates>
        <Rate Mon="${mon}" Tue="${tue}" Weds="${wed}" Thur="${thu}" Fri="${fri}" Sat="${sat}" Sun="${sun}" CurrencyCode="${escapeXml(curr)}">
          <BaseByGuestAmts>
${baseAmts}
          </BaseByGuestAmts>
          <AdditionalGuestAmounts>
${addAmts}
          </AdditionalGuestAmounts>
        </Rate>
      </Rates>
    </RateAmountMessage>`;
  }).join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<OTA_HotelRateAmountNotifRQ xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
xmlns:xsd="http://www.w3.org/2001/XMLSchema" xmlns="http://www.opentravel.org/OTA/2003/05"
EchoToken="${escapeXml(echoToken)}" TimeStamp="${escapeXml(timestamp)}" Target="${escapeXml(target)}" Version="1.000">
  <POS>
    <Source>
      <RequestorID ID="${escapeXml(requestorId)}" ID_Context="${escapeXml(idContext)}" MessagePassword="${escapeXml(password)}"/>
    </Source>
  </POS>
  <RateAmountMessages HotelCode="${escapeXml(hotelCode)}" HotelName="${escapeXml(hotelName)}">
${rateMessageBlocks}
  </RateAmountMessages>
</OTA_HotelRateAmountNotifRQ>`;
}

export function parseRateUpdateXml(xml: string): {
  echoToken: string;
  timestamp: string;
  hotelCode: string;
  hotelName: string;
  rateMessages: OtaRateMessageItem[];
} {
  const echoToken = getAttr(xml, 'EchoToken') || generateEchoToken('RATR');
  const timestamp = getAttr(xml, 'TimeStamp') || new Date().toISOString();

  const rateMessagesTag = xml.match(/<RateAmountMessages[^>]*>/i)?.[0] || '';
  const hotelCode = getAttr(rateMessagesTag, 'HotelCode') || 'Nat1234';
  const hotelName = getAttr(rateMessagesTag, 'HotelName') || 'Hotel Natanya';

  const messageBlocks = getAllTagBlocks(xml, 'RateAmountMessage');
  const rateMessages: OtaRateMessageItem[] = [];

  for (const block of messageBlocks) {
    const statusTag = block.match(/<StatusApplicationControl[^>]*>/i)?.[0] || '';
    const rateTag = block.match(/<Rate[^>]*>/i)?.[0] || '';

    const invTypeCode = getAttr(statusTag, 'InvTypeCode') || '';
    const ratePlanCode = getAttr(statusTag, 'RatePlanCode') || 'EP';
    const start = getAttr(statusTag, 'Start') || '';
    const end = getAttr(statusTag, 'End') || '';
    const currencyCode = getAttr(rateTag, 'CurrencyCode') || 'INR';

    const baseAmtsBlocks = getAllTagBlocks(block, 'BaseByGuestAmt');
    const baseByGuests: { guestCount: number; amountBeforeTax: number }[] = [];
    for (const b of baseAmtsBlocks) {
      const amt = parseFloat(getAttr(b, 'AmountBeforeTax') || '0');
      const gCount = parseInt(getAttr(b, 'NumberOfGuests') || '1', 10);
      if (amt > 0) baseByGuests.push({ guestCount: gCount, amountBeforeTax: amt });
    }

    const addAmtsBlocks = getAllTagBlocks(block, 'AdditionalGuestAmount');
    const additionalGuests: { ageQualifyingCode: '10' | '8' | '7'; amount: number }[] = [];
    for (const a of addAmtsBlocks) {
      const aqc = (getAttr(a, 'AgeQualifyingCode') || '10') as '10' | '8' | '7';
      const amt = parseFloat(getAttr(a, 'Amount') || '0');
      additionalGuests.push({ ageQualifyingCode: aqc, amount: amt });
    }

    if (invTypeCode) {
      rateMessages.push({
        invTypeCode,
        ratePlanCode,
        start,
        end,
        currencyCode,
        baseByGuests: baseByGuests.length > 0 ? baseByGuests : [{ guestCount: 1, amountBeforeTax: 2500 }, { guestCount: 2, amountBeforeTax: 3000 }],
        additionalGuests
      });
    }
  }

  return { echoToken, timestamp, hotelCode, hotelName, rateMessages };
}

export function buildRateUpdateResponseXml(params: {
  echoToken: string;
  timestamp?: string;
  isSuccess: boolean;
  error?: { code?: string; type?: string; status?: string; shortText: string };
}): string {
  const timestamp = params.timestamp || new Date().toISOString();

  if (params.isSuccess) {
    return `<?xml version="1.0" encoding="UTF-8"?>
<OTA_HotelRateAmountNotifRS xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
xmlns:xsd="http://www.w3.org/2001/XMLSchema" xmlns="http://www.opentravel.org/OTA/2003/05"
EchoToken="${escapeXml(params.echoToken)}" TimeStamp="${escapeXml(timestamp)}" Version="1.000">
  <Success/>
</OTA_HotelRateAmountNotifRS>`;
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<OTA_HotelRateAmountNotifRS EchoToken="${escapeXml(params.echoToken)}" TimeStamp="${escapeXml(timestamp)}" Version="1.000">
  <Errors>
    <Error Code="${escapeXml(params.error?.code || 'ERR_RATE_01')}" Type="${escapeXml(params.error?.type || 'ProcessingError')}" Status="${escapeXml(params.error?.status || 'Failed')}" ShortText="${escapeXml(params.error?.shortText || 'Rate update error')}"/>
  </Errors>
</OTA_HotelRateAmountNotifRS>`;
}

// ==========================================
// 9. NEW RESERVATIONS (OTA_HotelResNotifRQ & RS)
// ==========================================

export function buildReservationRequestXml(
  booking: BookingRecord,
  hotelContact: HotelContact,
  pmsConfig: PmsApiConfig
): string {
  const echoToken = generateEchoToken('RES');
  const timestamp = new Date().toISOString();
  const createDateTime = booking.createdAt || timestamp;
  const requestorId = pmsConfig.requestorId || pmsConfig.channelCode || 'admin';
  const messagePassword = pmsConfig.messagePassword || 'admin';
  const idContext = pmsConfig.idContext || 'WINCLOUD';
  const uniqueId = booking.pnr || `HN-${Date.now()}`;
  const hotelCode = pmsConfig.propertyCode || 'Nat1234';
  const hotelName = hotelContact.name || 'Hotel Natanya';

  // Calculate daily rates xml
  const checkInDate = new Date(booking.checkIn);
  const nights = booking.nights || 1;
  const nightlyBeforeTax = Math.round((booking.pricing.subtotal / (nights * booking.roomsCount)) * 100) / 100;
  const nightlyAfterTax = Math.round((booking.pricing.grandTotal / (nights * booking.roomsCount)) * 100) / 100;

  const dailyRatesLines: string[] = [];
  for (let i = 0; i < nights; i++) {
    const curDate = new Date(checkInDate);
    curDate.setDate(checkInDate.getDate() + i);
    const dateStr = curDate.toISOString().split('T')[0];
    dailyRatesLines.push(`            <Rate EffectiveDate="${escapeXml(dateStr)}">
              <Base AmountBeforeTax="${escapeXml(nightlyBeforeTax)}" AmountAfterTax="${escapeXml(nightlyAfterTax)}" CurrencyCode="${escapeXml(booking.pricing.currency || 'INR')}"/>
            </Rate>`);
  }

  const specialReqs = booking.guestDetails.specialRequests || 'Standard VIP hospitality requested.';
  const depositAmount = booking.payment.paidAmount || booking.pricing.grandTotal;

  return `<?xml version="1.0" encoding="UTF-8"?>
<OTA_HotelResNotifRQ xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
xmlns:xsd="http://www.w3.org/2001/XMLSchema" xmlns="http://www.opentravel.org/OTA/2003/05"
EchoToken="${escapeXml(echoToken)}" TimeStamp="${escapeXml(timestamp)}" Version="1.000" ResStatus="Commit">
  <POS>
    <Source>
      <RequestorID ID="${escapeXml(requestorId)}" ID_Context="${escapeXml(idContext)}" MessagePassword="${escapeXml(messagePassword)}" Type="14" />
      <BookingChannel Type="7">
        <CompanyName>Hotel Natanya Direct Booking Engine</CompanyName>
      </BookingChannel>
    </Source>
  </POS>
  <HotelReservations>
    <HotelReservation CreateDateTime="${escapeXml(createDateTime)}">
      <UniqueID ID="${escapeXml(uniqueId)}" Type="14" ID_Context="${escapeXml(idContext)}" />
      <RoomStays>
        <RoomStay MarketCode="DIRECT" SourceOfBusiness="WEB_ARI" IndexNumber="1">
          <BasicPropertyInfo HotelCode="${escapeXml(hotelCode)}" HotelName="${escapeXml(hotelName)}" />
          <RatePlans>
            <RatePlan RatePlanCode="${escapeXml(booking.ratePlan.code)}" RatePlanName="${escapeXml(booking.ratePlan.name)}"/>
          </RatePlans>
          <RoomTypes>
            <RoomType NumberOfUnits="${escapeXml(booking.roomsCount)}" RoomTypeCode="${escapeXml(booking.roomCode)}">
              <RoomDescription Name="${escapeXml(booking.roomName)}"/>
            </RoomType>
          </RoomTypes>
          <GuestCounts>
            <GuestCount AgeQualifyingCode="10" Count="${escapeXml(booking.adults)}"/>
            <GuestCount AgeQualifyingCode="8" Count="${escapeXml(booking.children)}"/>
          </GuestCounts>
          <ResGuestRPHs>
            <ResGuestRPH RPH="0" />
          </ResGuestRPHs>
          <TimeSpan Start="${escapeXml(booking.checkIn)}" End="${escapeXml(booking.checkOut)}" />
          <RoomRates>
            <RoomRate>
              <Rates>
${dailyRatesLines.join('\n')}
              </Rates>
            </RoomRate>
          </RoomRates>
          <Total AmountBeforeTax="${escapeXml(booking.pricing.subtotal)}" AmountAfterTax="${escapeXml(booking.pricing.grandTotal)}" CurrencyCode="${escapeXml(booking.pricing.currency || 'INR')}"/>
          <DepositPayments>
            <GuaranteePayment>
              <AmountPercent Amount="${escapeXml(depositAmount)}" CurrencyCode="${escapeXml(booking.pricing.currency || 'INR')}"/>
            </GuaranteePayment>
          </DepositPayments>
          <Comments>
            <Comment Name="GuestSpecialRequests">
              <Text>${escapeXml(specialReqs)}</Text>
            </Comment>
          </Comments>
        </RoomStay>
      </RoomStays>
      <ResGuests>
        <ResGuest ResGuestRPH="0">
          <Profiles>
            <ProfileInfo>
              <UniqueID ID="GST-${escapeXml(booking.pnr)}" Type="1" ID_Context="Guest Profile ID" />
              <Profile ProfileType="1">
                <Customer>
                  <PersonName>
                    <NameTitle>${escapeXml(booking.guestDetails.title || 'Mr.')}</NameTitle>
                    <GivenName>${escapeXml(booking.guestDetails.firstName)}</GivenName>
                    <Surname>${escapeXml(booking.guestDetails.lastName)}</Surname>
                  </PersonName>
                  <Telephone PhoneNumber="${escapeXml(booking.guestDetails.phone)}" PhoneTechType="5"/>
                  <Email>${escapeXml(booking.guestDetails.email)}</Email>
                  <Address>
                    <AddressLine>${escapeXml(booking.guestDetails.city || 'Thanjavur Road')}</AddressLine>
                    <CityName>${escapeXml(booking.guestDetails.city || 'Thanjavur')}</CityName>
                    <CountryName Code="IN">${escapeXml(booking.guestDetails.country || 'India')}</CountryName>
                    <PostalCode>613007</PostalCode>
                  </Address>
                  <PaymentForm>
                    <PaymentCard CardCode="VI" ExpireDate="1228">
                      <CardHolderName>${escapeXml(booking.guestDetails.firstName)} ${escapeXml(booking.guestDetails.lastName)}</CardHolderName>
                      <CardType>UPI_OR_SECURE_GATEWAY</CardType>
                      <CardNumber>4111********1111</CardNumber>
                    </PaymentCard>
                  </PaymentForm>
                </Customer>
              </Profile>
            </ProfileInfo>
          </Profiles>
        </ResGuest>
      </ResGuests>
      <ResGlobalInfo>
        <Comments>
          <Comment>
            <Text>Booked via Hotel Natanya WinCloud Real-Time Engine</Text>
          </Comment>
        </Comments>
        <Total AmountBeforeTax="${escapeXml(booking.pricing.subtotal)}" AmountIncludingMarkup="${escapeXml(booking.pricing.grandTotal)}" CurrencyCode="${escapeXml(booking.pricing.currency || 'INR')}">
          <Taxes>
            <Tax Amount="${escapeXml(booking.pricing.taxesGst)}" CurrencyCode="${escapeXml(booking.pricing.currency || 'INR')}" />
          </Taxes>
        </Total>
      </ResGlobalInfo>
    </HotelReservation>
  </HotelReservations>
</OTA_HotelResNotifRQ>`;
}

export function buildReservationResponseXml(params: {
  echoToken: string;
  timestamp?: string;
  isSuccess: boolean;
  channelReservationId?: string;
  pmsReservationNumber?: string;
  error?: { code?: string; type?: string; status?: string; shortText: string };
}): string {
  const timestamp = params.timestamp || new Date().toISOString();

  if (params.isSuccess) {
    const channelId = params.channelReservationId || `CHN-${Date.now()}`;
    const pmsId = params.pmsReservationNumber || `PMS-${Date.now().toString().slice(-6)}`;

    return `<?xml version="1.0" encoding="UTF-8"?>
<OTA_HotelResNotifRS xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
xmlns:xsd="http://www.w3.org/2001/XMLSchema" xmlns="http://www.opentravel.org/OTA/2003/05"
EchoToken="${escapeXml(params.echoToken)}" TimeStamp="${escapeXml(timestamp)}" Version="1.000">
  <Success/>
  <HotelReservations>
    <HotelReservation>
      <ResGlobalInfo>
        <HotelReservationIDs>
          <HotelReservationID ResID_Type="8" ResID_Value="${escapeXml(channelId)}" />
          <HotelReservationID ResID_Type="3" ResID_Value="${escapeXml(pmsId)}" />
        </HotelReservationIDs>
      </ResGlobalInfo>
    </HotelReservation>
  </HotelReservations>
</OTA_HotelResNotifRS>`;
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<OTA_HotelResNotifRS EchoToken="${escapeXml(params.echoToken)}" TimeStamp="${escapeXml(timestamp)}" Version="1.000">
  <Errors>
    <Error Code="${escapeXml(params.error?.code || 'ERR_RES_01')}" Type="${escapeXml(params.error?.type || 'ReservationError')}" Status="${escapeXml(params.error?.status || 'Failed')}" ShortText="${escapeXml(params.error?.shortText || 'Reservation could not be committed.')}"/>
  </Errors>
</OTA_HotelResNotifRS>`;
}

// ==========================================
// 10. AMEND RESERVATIONS (OTA_HotelResModifyNotifRQ & RS)
// ==========================================

export function buildModifyReservationRequestXml(
  booking: BookingRecord,
  hotelContact: HotelContact,
  pmsConfig: PmsApiConfig
): string {
  const echoToken = generateEchoToken('MOD');
  const timestamp = new Date().toISOString();
  const createDateTime = timestamp;
  const requestorId = pmsConfig.requestorId || pmsConfig.channelCode || 'admin';
  const messagePassword = pmsConfig.messagePassword || 'admin';
  const idContext = pmsConfig.idContext || 'WINCLOUD';
  const uniqueId = booking.pnr || `HN-${Date.now()}`;
  const hotelCode = pmsConfig.propertyCode || 'Nat1234';
  const hotelName = hotelContact.name || 'Hotel Natanya';

  const checkInDate = new Date(booking.checkIn);
  const nights = booking.nights || 1;
  const nightlyBeforeTax = Math.round((booking.pricing.subtotal / (nights * booking.roomsCount)) * 100) / 100;
  const nightlyAfterTax = Math.round((booking.pricing.grandTotal / (nights * booking.roomsCount)) * 100) / 100;

  const dailyRatesLines: string[] = [];
  for (let i = 0; i < nights; i++) {
    const curDate = new Date(checkInDate);
    curDate.setDate(checkInDate.getDate() + i);
    const dateStr = curDate.toISOString().split('T')[0];
    dailyRatesLines.push(`            <Rate EffectiveDate="${escapeXml(dateStr)}">
              <Base AmountBeforeTax="${escapeXml(nightlyBeforeTax)}" AmountAfterTax="${escapeXml(nightlyAfterTax)}" CurrencyCode="${escapeXml(booking.pricing.currency || 'INR')}"/>
            </Rate>`);
  }

  const specialReqs = booking.guestDetails.specialRequests || 'Amend dates/details requested.';
  const depositAmount = booking.payment.paidAmount || booking.pricing.grandTotal;

  return `<?xml version="1.0" encoding="UTF-8"?>
<OTA_HotelResModifyNotifRQ xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
xmlns:xsd="http://www.w3.org/2001/XMLSchema" xmlns="http://www.opentravel.org/OTA/2003/05"
EchoToken="${escapeXml(echoToken)}" TimeStamp="${escapeXml(timestamp)}" Version="1.000" ResStatus="Modify">
  <POS>
    <Source>
      <RequestorID ID="${escapeXml(requestorId)}" ID_Context="${escapeXml(idContext)}" MessagePassword="${escapeXml(messagePassword)}" Type="14" />
      <BookingChannel Type="7">
        <CompanyName>Hotel Natanya Direct Engine</CompanyName>
      </BookingChannel>
    </Source>
  </POS>
  <HotelResModifies>
    <HotelResModify CreateDateTime="${escapeXml(createDateTime)}">
      <UniqueID ID="${escapeXml(uniqueId)}" Type="14" ID_Context="${escapeXml(idContext)}" />
      <RoomStays>
        <RoomStay MarketCode="DIRECT" SourceOfBusiness="WEB_AMEND" IndexNumber="1">
          <BasicPropertyInfo HotelCode="${escapeXml(hotelCode)}" HotelName="${escapeXml(hotelName)}" />
          <RatePlans>
            <RatePlan RatePlanCode="${escapeXml(booking.ratePlan.code)}" RatePlanName="${escapeXml(booking.ratePlan.name)}"/>
          </RatePlans>
          <RoomTypes>
            <RoomType NumberOfUnits="${escapeXml(booking.roomsCount)}" RoomTypeCode="${escapeXml(booking.roomCode)}">
              <RoomDescription Name="${escapeXml(booking.roomName)}"/>
            </RoomType>
          </RoomTypes>
          <GuestCounts>
            <GuestCount AgeQualifyingCode="10" Count="${escapeXml(booking.adults)}"/>
            <GuestCount AgeQualifyingCode="8" Count="${escapeXml(booking.children)}"/>
          </GuestCounts>
          <ResGuestRPHs>
            <ResGuestRPH RPH="0" />
          </ResGuestRPHs>
          <TimeSpan Start="${escapeXml(booking.checkIn)}" End="${escapeXml(booking.checkOut)}" />
          <RoomRates>
            <RoomRate>
              <Rates>
${dailyRatesLines.join('\n')}
              </Rates>
            </RoomRate>
          </RoomRates>
          <Total AmountBeforeTax="${escapeXml(booking.pricing.subtotal)}" AmountAfterTax="${escapeXml(booking.pricing.grandTotal)}" CurrencyCode="${escapeXml(booking.pricing.currency || 'INR')}"/>
          <DepositPayments>
            <GuaranteePayment>
              <AmountPercent Amount="${escapeXml(depositAmount)}" CurrencyCode="${escapeXml(booking.pricing.currency || 'INR')}"/>
            </GuaranteePayment>
          </DepositPayments>
          <Comments>
            <Comment Name="AmendRequests">
              <Text>${escapeXml(specialReqs)}</Text>
            </Comment>
          </Comments>
        </RoomStay>
      </RoomStays>
      <ResGuests>
        <ResGuest ResGuestRPH="0">
          <Profiles>
            <ProfileInfo>
              <UniqueID ID="GST-${escapeXml(booking.pnr)}" Type="1" ID_Context="Guest Profile ID" />
              <Profile ProfileType="1">
                <Customer>
                  <PersonName>
                    <NameTitle>${escapeXml(booking.guestDetails.title || 'Mr.')}</NameTitle>
                    <GivenName>${escapeXml(booking.guestDetails.firstName)}</GivenName>
                    <Surname>${escapeXml(booking.guestDetails.lastName)}</Surname>
                  </PersonName>
                  <Telephone PhoneNumber="${escapeXml(booking.guestDetails.phone)}" PhoneTechType="5"/>
                  <Email>${escapeXml(booking.guestDetails.email)}</Email>
                  <Address>
                    <AddressLine>${escapeXml(booking.guestDetails.city || 'Thanjavur Road')}</AddressLine>
                    <CityName>${escapeXml(booking.guestDetails.city || 'Thanjavur')}</CityName>
                    <CountryName Code="IN">${escapeXml(booking.guestDetails.country || 'India')}</CountryName>
                    <PostalCode>613007</PostalCode>
                  </Address>
                  <PaymentForm>
                    <PaymentCard CardCode="VI" ExpireDate="1228">
                      <CardHolderName>${escapeXml(booking.guestDetails.firstName)} ${escapeXml(booking.guestDetails.lastName)}</CardHolderName>
                      <CardType>UPI_OR_SECURE_GATEWAY</CardType>
                      <CardNumber>4111********1111</CardNumber>
                    </PaymentCard>
                  </PaymentForm>
                </Customer>
              </Profile>
            </ProfileInfo>
          </Profiles>
        </ResGuest>
      </ResGuests>
      <ResGlobalInfo>
        <Comments>
          <Comment>
            <Text>Amended through Hotel Natanya Direct WinCloud Portal</Text>
          </Comment>
        </Comments>
        <Total AmountBeforeTax="${escapeXml(booking.pricing.subtotal)}" AmountIncludingMarkup="${escapeXml(booking.pricing.grandTotal)}" CurrencyCode="${escapeXml(booking.pricing.currency || 'INR')}">
          <Taxes>
            <Tax Amount="${escapeXml(booking.pricing.taxesGst)}" CurrencyCode="${escapeXml(booking.pricing.currency || 'INR')}" />
          </Taxes>
        </Total>
      </ResGlobalInfo>
    </HotelResModify>
  </HotelResModifies>
</OTA_HotelResModifyNotifRQ>`;
}

export function buildModifyResponseXml(params: {
  echoToken: string;
  timestamp?: string;
  isSuccess: boolean;
  channelReservationId?: string;
  pmsReservationNumber?: string;
  error?: { code?: string; type?: string; status?: string; shortText: string };
}): string {
  const timestamp = params.timestamp || new Date().toISOString();

  if (params.isSuccess) {
    const channelId = params.channelReservationId || `CHN-${Date.now()}`;
    const pmsId = params.pmsReservationNumber || `PMS-${Date.now().toString().slice(-6)}`;

    return `<?xml version="1.0" encoding="UTF-8"?>
<OTA_HotelResModifyNotifRS xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
xmlns:xsd="http://www.w3.org/2001/XMLSchema" xmlns="http://www.opentravel.org/OTA/2003/05"
EchoToken="${escapeXml(params.echoToken)}" TimeStamp="${escapeXml(timestamp)}" Version="1.000">
  <Success/>
  <HotelReservations>
    <HotelReservation>
      <ResGlobalInfo>
        <HotelReservationIDs>
          <HotelReservationID ResID_Type="8" ResID_Value="${escapeXml(channelId)}" />
          <HotelReservationID ResID_Type="3" ResID_Value="${escapeXml(pmsId)}" />
        </HotelReservationIDs>
      </ResGlobalInfo>
    </HotelReservation>
  </HotelReservations>
</OTA_HotelResModifyNotifRS>`;
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<OTA_HotelResModifyNotifRS EchoToken="${escapeXml(params.echoToken)}" TimeStamp="${escapeXml(timestamp)}" Version="1.000">
  <Errors>
    <Error Code="${escapeXml(params.error?.code || 'ERR_MOD_01')}" Type="${escapeXml(params.error?.type || 'ModifyError')}" Status="${escapeXml(params.error?.status || 'Failed')}" ShortText="${escapeXml(params.error?.shortText || 'Reservation modification failed.')}"/>
  </Errors>
</OTA_HotelResModifyNotifRS>`;
}

// ==========================================
// 11. RESERVATION CANCELLATION (OTA_CancelRQ & RS)
// ==========================================

export function buildCancelReservationRequestXml(
  booking: BookingRecord,
  hotelContact: HotelContact,
  pmsConfig: PmsApiConfig
): string {
  const echoToken = generateEchoToken('CAN');
  const timestamp = new Date().toISOString();
  const requestorId = pmsConfig.requestorId || pmsConfig.channelCode || 'admin';
  const messagePassword = pmsConfig.messagePassword || 'admin';
  const idContext = pmsConfig.idContext || 'WINCLOUD';
  const uniqueId = booking.pnr || `HN-${Date.now()}`;
  const hotelCode = pmsConfig.propertyCode || 'Nat1234';
  const hotelName = hotelContact.name || 'Hotel Natanya';

  return `<?xml version="1.0" encoding="UTF-8"?>
<OTA_CancelRQ xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
xmlns:xsd="http://www.w3.org/2001/XMLSchema" xmlns="http://www.opentravel.org/OTA/2003/05"
EchoToken="${escapeXml(echoToken)}" TimeStamp="${escapeXml(timestamp)}" Version="1.000" CancelType="Cancel">
  <POS>
    <Source>
      <RequestorID ID="${escapeXml(requestorId)}" ID_Context="${escapeXml(idContext)}" MessagePassword="${escapeXml(messagePassword)}" Type="14" />
      <BookingChannel Type="7">
        <CompanyName>Hotel Natanya Direct Booking Engine</CompanyName>
      </BookingChannel>
    </Source>
  </POS>
  <UniqueID ID="${escapeXml(uniqueId)}" Type="14" ID_Context="${escapeXml(idContext)}" />
  <Verification>
    <PersonName>
      <GivenName>${escapeXml(booking.guestDetails.firstName)}</GivenName>
      <Surname>${escapeXml(booking.guestDetails.lastName)}</Surname>
    </PersonName>
    <ReservationTimeSpan Start="${escapeXml(booking.checkIn)}" End="${escapeXml(booking.checkOut)}"/>
    <TPA_Extensions>
      <BasicPropertyInfo HotelCode="${escapeXml(hotelCode)}" HotelName="${escapeXml(hotelName)}" />
    </TPA_Extensions>
  </Verification>
</OTA_CancelRQ>`;
}

export function parseCancelRequestXml(xml: string): OtaParsedCancel {
  const echoToken = getAttr(xml, 'EchoToken') || generateEchoToken('CANR');
  const timestamp = getAttr(xml, 'TimeStamp') || new Date().toISOString();
  const cancelType = getAttr(xml, 'CancelType') || 'Cancel';

  const uniqueIdTag = xml.match(/<UniqueID[^>]*>/i)?.[0] || '';
  const channelReservationId = getAttr(uniqueIdTag, 'ID') || '';

  const givenName = getTagContent(xml, 'GivenName') || '';
  const surname = getTagContent(xml, 'Surname') || '';

  const timeSpanTag = xml.match(/<ReservationTimeSpan[^>]*>/i)?.[0] || '';
  const checkIn = getAttr(timeSpanTag, 'Start') || undefined;
  const checkOut = getAttr(timeSpanTag, 'End') || undefined;

  const propTag = xml.match(/<BasicPropertyInfo[^>]*>/i)?.[0] || '';
  const hotelCode = getAttr(propTag, 'HotelCode') || 'Nat1234';
  const hotelName = getAttr(propTag, 'HotelName') || 'Hotel Natanya';

  return {
    echoToken,
    timestamp,
    cancelType,
    channelReservationId,
    givenName,
    surname,
    checkIn,
    checkOut,
    hotelCode,
    hotelName
  };
}

export function buildCancelResponseXml(params: {
  echoToken: string;
  timestamp?: string;
  isSuccess: boolean;
  channelReservationId?: string;
  pmsReservationNumber?: string;
  error?: { code?: string; type?: string; status?: string; shortText: string };
}): string {
  const timestamp = params.timestamp || new Date().toISOString();

  if (params.isSuccess) {
    const channelId = params.channelReservationId || `CHN-${Date.now()}`;
    const pmsId = params.pmsReservationNumber || `PMS-${Date.now().toString().slice(-6)}`;

    return `<?xml version="1.0" encoding="UTF-8"?>
<OTA_CancelRS xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
xmlns:xsd="http://www.w3.org/2001/XMLSchema" xmlns="http://www.opentravel.org/OTA/2003/05"
EchoToken="${escapeXml(params.echoToken)}" TimeStamp="${escapeXml(timestamp)}" Version="1.000" Status="Cancelled">
  <Success/>
  <UniqueID Type="14" ID="${escapeXml(channelId)}" />
  <UniqueID Type="10" ID="${escapeXml(pmsId)}" />
</OTA_CancelRS>`;
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<OTA_CancelRS EchoToken="${escapeXml(params.echoToken)}" TimeStamp="${escapeXml(timestamp)}" Version="1.000">
  <Errors>
    <Error Code="${escapeXml(params.error?.code || 'ERR_CAN_01')}" Type="${escapeXml(params.error?.type || 'CancellationError')}" Status="${escapeXml(params.error?.status || 'Failed')}" ShortText="${escapeXml(params.error?.shortText || 'Cancellation rejected by PMS.')}"/>
  </Errors>
</OTA_CancelRS>`;
}
