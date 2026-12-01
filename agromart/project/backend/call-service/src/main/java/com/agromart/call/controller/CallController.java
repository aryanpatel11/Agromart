package com.agromart.call.controller;

import com.agromart.call.dto.InitiateCallRequest;
import com.agromart.call.dto.InitiateCallResponse;
import com.agromart.call.service.CallSessionService;
import com.agromart.call.service.UserLookupClient;
import com.twilio.security.RequestValidator;
import com.twilio.twiml.VoiceResponse;
import com.twilio.twiml.voice.Dial;
import com.twilio.twiml.voice.Number;
import com.twilio.twiml.voice.Say;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.HashMap;
import java.util.Map;

/**
 * Implements call masking: the buyer never learns the seller's real phone
 * number, and the seller sees the shared AgroMart Twilio number, not the
 * buyer's.
 *
 * Flow:
 *  1. Buyer taps "Call seller" -> frontend POSTs /api/v1/calls/initiate.
 *  2. We resolve the seller's real number (via user-service) and remember
 *     "if THIS buyer number calls in next, bridge them to THIS seller".
 *  3. We hand the frontend the one shared Twilio number; it opens
 *     tel:+<that number> so the buyer's own phone dials it.
 *  4. Twilio receives that call and POSTs to /api/v1/calls/webhook with the
 *     buyer's caller ID as "From". We look that up in the session map and
 *     tell Twilio (via TwiML) to dial the seller, with the caller ID Twilio
 *     presents to the seller set to the shared AgroMart number — never the
 *     buyer's real number, and the buyer never sees the seller's number
 *     either, since they only ever dialed the shared Twilio number.
 */
@RestController
@RequestMapping("/api/v1/calls")
public class CallController {

    private static final Logger log = LoggerFactory.getLogger(CallController.class);

    private final CallSessionService sessionService;
    private final UserLookupClient userLookupClient;
    private final String twilioNumber;
    private final String twilioAuthToken;
    private final boolean validateTwilioSignature;

    public CallController(
            CallSessionService sessionService,
            UserLookupClient userLookupClient,
            @Value("${twilio.phone-number}") String twilioNumber,
            @Value("${twilio.auth-token}") String twilioAuthToken,
            @Value("${agromart.call.validate-twilio-signature:false}") boolean validateTwilioSignature) {
        this.sessionService = sessionService;
        this.userLookupClient = userLookupClient;
        this.twilioNumber = twilioNumber;
        this.twilioAuthToken = twilioAuthToken;
        this.validateTwilioSignature = validateTwilioSignature;
    }

    @PostMapping("/initiate")
    public InitiateCallResponse initiate(@Valid @RequestBody InitiateCallRequest request) {
        UserLookupClient.SellerInfo seller = userLookupClient.getSellerPhone(request.sellerId());

        String buyerPhone = CallSessionService.normalize(request.buyerPhone());
        String sellerPhone = CallSessionService.normalize(seller.phone());

        sessionService.startSession(buyerPhone, sellerPhone, request.sellerId());

        log.info("Call session started: buyer {} -> seller {} (expires in {}s)",
                mask(buyerPhone), mask(sellerPhone), sessionService.ttlSeconds());

        return new InitiateCallResponse(twilioNumber, sessionService.ttlSeconds());
    }

    @PostMapping(value = "/webhook", produces = MediaType.APPLICATION_XML_VALUE)
    public ResponseEntity<String> webhook(
            HttpServletRequest httpRequest,
            @RequestParam("From") String from,
            @RequestParam(value = "To", required = false) String to) {

        if (validateTwilioSignature && !isValidTwilioRequest(httpRequest)) {
            log.warn("Rejected webhook call with an invalid Twilio signature from {}", mask(from));
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

        String buyerPhone = CallSessionService.normalize(from);
        CallSessionService.Session session = sessionService.findByBuyerPhone(buyerPhone);

        VoiceResponse response;
        if (session == null) {
            log.info("No active call session for incoming caller {}", mask(buyerPhone));
            response = new VoiceResponse.Builder()
                    .say(new Say.Builder(
                            "Sorry, we couldn't find an active AgroMart call session for this number. "
                                    + "Please start the call again from the AgroMart app.")
                            .build())
                    .build();
        } else {
            log.info("Bridging incoming call from {} to seller {}", mask(buyerPhone), mask(session.sellerPhone()));
            response = new VoiceResponse.Builder()
                    .dial(new Dial.Builder()
                            .callerId(twilioNumber) // the seller sees AgroMart's number, never the buyer's
                            .number(new Number.Builder(session.sellerPhone()).build())
                            .build())
                    .build();
        }

        return ResponseEntity.ok(response.toXml());
    }

    private boolean isValidTwilioRequest(HttpServletRequest request) {
        String signature = request.getHeader("X-Twilio-Signature");
        if (signature == null) return false;

        // Must be the EXACT public URL Twilio was configured to call
        // (scheme + host from your LocalTunnel/production URL, not localhost).
        String url = request.getRequestURL().toString();

        Map<String, String> params = new HashMap<>();
        request.getParameterMap().forEach((key, values) -> {
            if (values.length > 0) params.put(key, values[0]);
        });

        return new RequestValidator(twilioAuthToken).validate(url, params, signature);
    }

    private static String mask(String phone) {
        if (phone == null || phone.length() < 4) return "****";
        return "*".repeat(phone.length() - 4) + phone.substring(phone.length() - 4);
    }
}
