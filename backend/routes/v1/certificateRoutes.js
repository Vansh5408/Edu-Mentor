const express = require('express');
const router = express.Router();
const certificateController = require('../../controllers/certificateController');
const asyncWrapper = require('../../utils/asyncWrapper');
const { verifyToken } = require('../../middlewares/authMiddleware');
const roleMiddleware = require('../../middlewares/roleMiddleware');


router.get('/verify/:token', asyncWrapper(certificateController.verifyCertificate));


router.use(verifyToken);


router.post('/generate/:courseId', roleMiddleware(['Student']), asyncWrapper(certificateController.generateCertificate));
router.get('/', roleMiddleware(['Student']), asyncWrapper(certificateController.getStudentCertificates));
router.get('/:id', roleMiddleware(['Student']), asyncWrapper(certificateController.getCertificateDetails));


router.put('/:id/revoke', roleMiddleware(['Admin']), asyncWrapper(certificateController.revokeCertificate));
router.get('/admin/all', roleMiddleware(['Admin']), asyncWrapper(certificateController.getAllCertificatesAdmin));

module.exports = router;
